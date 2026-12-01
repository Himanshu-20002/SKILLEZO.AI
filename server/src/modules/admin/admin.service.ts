import mongoose from "mongoose";
import { JobModel } from "@/database/models/Job.model";
import { ResumeModel } from "@/database/models/Resume.model";
import { ApplicationModel } from "@/database/models/Application.model";
import { ProfileModel } from "@/database/models/Profile.model";
import { VerificationModel } from "@/database/models/Verification.model";
import { SubscriptionModel, PlanTier, SubscriptionStatus } from "@/database/models/Subscription.model";
import { TokenAccountModel } from "@/database/models/TokenAccount.model";
import { TokenUsageLogModel, TokenFeature } from "@/database/models/TokenUsageLog.model";
import { planService } from "@/modules/plan/plan.service";
import { PLAN_CONFIG } from "@/modules/plan/plan.constants";
import { BILLING_PLANS } from "@/modules/billing/billing.constants";
import { JobIngestionCron } from "@/modules/job-ingestion/job-ingestion.cron";
import { UserRole, AccountStatus, JobStatus, JobSourceType } from "@/core/constants/enums";
import { AppError } from "@/core/utils/AppError";
import { HTTP_STATUS } from "@/core/constants/http-status";
import { ERROR_CODES } from "@/core/constants/error-codes";
import { SUPER_ADMIN_EMAIL } from "@/core/auth/middleware/requireRole";
import { cacheService } from "@/core/cache";
import { resumeAtsEngine } from "@/modules/resume/resume.ats";
import {
  AdminUserQuery,
  AdminJobQuery,
  AdminResumeQuery,
  AdminPlanKey,
} from "./admin.dto";

export class AdminService {
  private static getUserCollection() {
    if (!mongoose.connection.db) {
      throw new Error("Database connection is not established.");
    }
    return mongoose.connection.db.collection("user");
  }

  /**
   * Helper to build a robust MongoDB query matching string id or BSON ObjectId
   */
  public static getUserQuery(userId: string) {
    const queries: any[] = [{ id: userId }, { _id: userId }];
    if (mongoose.Types.ObjectId.isValid(userId)) {
      queries.push({ _id: new mongoose.Types.ObjectId(userId) });
    }
    return { $or: queries };
  }

  /**
   * System & Platform live metrics aggregator
   */
  public static async getPlatformMetrics() {
    const userColl = this.getUserCollection();

    // 1. User metrics
    const [totalUsers, candidates, recruiters, admins, activeUsers, suspendedUsers] =
      await Promise.all([
        userColl.countDocuments(),
        userColl.countDocuments({ role: UserRole.CANDIDATE }),
        userColl.countDocuments({ role: UserRole.RECRUITER }),
        userColl.countDocuments({ $or: [{ role: UserRole.ADMIN }, { email: SUPER_ADMIN_EMAIL }] }),
        userColl.countDocuments({ accountStatus: { $ne: AccountStatus.SUSPENDED } }),
        userColl.countDocuments({ accountStatus: AccountStatus.SUSPENDED }),
      ]);

    // 2. Job metrics
    const [totalJobs, activeJobs, closedJobs, externalJobs, platformJobs] =
      await Promise.all([
        JobModel.countDocuments(),
        JobModel.countDocuments({ status: JobStatus.ACTIVE }),
        JobModel.countDocuments({ status: JobStatus.CLOSED }),
        JobModel.countDocuments({ sourceType: JobSourceType.EXTERNAL }),
        JobModel.countDocuments({ sourceType: JobSourceType.PLATFORM }),
      ]);

    // 3. Resume & Intelligence metrics
    const [totalResumes, parsedResumes, failedResumes] = await Promise.all([
      ResumeModel.countDocuments(),
      ResumeModel.countDocuments({ status: "parsed" }),
      ResumeModel.countDocuments({ status: "failed" }),
    ]);

    // Calculate average ATS score across parsed resumes
    let avgAtsScore = 80;
    try {
      const parsedSample = await ResumeModel.find({ status: "parsed" })
        .sort({ updatedAt: -1 })
        .limit(20)
        .select({ extractedData: 1, rawText: 1 })
        .lean();

      if (parsedSample.length > 0) {
        let totalScore = 0;
        let counted = 0;
        for (const sample of parsedSample) {
          if (sample.extractedData || sample.rawText) {
            const score = resumeAtsEngine.analyze((sample.extractedData || {}) as any, sample.rawText || "").atsScore;
            if (score) {
              totalScore += score;
              counted++;
            }
          }
        }
        if (counted > 0) {
          avgAtsScore = Math.round(totalScore / counted);
        }
      }
    } catch {
      avgAtsScore = 80;
    }

    // 4. Job Applications & Skill Verifications
    const [totalApplications, totalVerifications] = await Promise.all([
      ApplicationModel.countDocuments(),
      VerificationModel.countDocuments({ score: { $gte: 70 } }),
    ]);

    return {
      users: {
        total: totalUsers,
        candidates,
        recruiters,
        admins: Math.max(admins, 1),
        active: activeUsers,
        suspended: suspendedUsers,
      },
      jobs: {
        total: totalJobs,
        active: activeJobs,
        closed: closedJobs,
        external: externalJobs,
        platform: platformJobs,
      },
      resumes: {
        total: totalResumes,
        parsed: parsedResumes,
        failed: failedResumes,
        avgAtsScore,
      },
      activity: {
        applications: totalApplications,
        verifications: totalVerifications,
      },
      system: {
        uptime: process.uptime(),
        memoryUsageMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        nodeVersion: process.version,
        environment: process.env.NODE_ENV || "development",
      },
    };
  }

  /**
   * Paginated user directory with search & filters
   */
  public static async listUsers(query: AdminUserQuery) {
    const userColl = this.getUserCollection();
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};

    if (query.role) {
      filter.role = query.role;
    }

    if (query.status) {
      filter.accountStatus = query.status;
    }

    if (query.search && query.search.trim()) {
      const regex = new RegExp(query.search.trim(), "i");
      filter.$or = [{ email: regex }, { name: regex }];
    }

    const [total, rawUsers] = await Promise.all([
      userColl.countDocuments(filter),
      userColl
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
    ]);

    const userIds = rawUsers
      .map((u: any) => u.id || u._id?.toString())
      .filter(Boolean);

    const [subscriptions, tokenAccounts] = await Promise.all([
      userIds.length > 0 ? SubscriptionModel.find({ userId: { $in: userIds } }).lean() : Promise.resolve([]),
      userIds.length > 0 ? TokenAccountModel.find({ userId: { $in: userIds } }).lean() : Promise.resolve([]),
    ]);

    const subMap = new Map<string, any>(subscriptions.map((s: any) => [s.userId, s]));
    const tokenMap = new Map<string, any>(tokenAccounts.map((t: any) => [t.userId, t]));

    const users = rawUsers.map((u: any) => {
      const uid = u.id || u._id?.toString();
      const sub = subMap.get(uid);
      const tok = tokenMap.get(uid);
      const tier = (sub?.tier as PlanTier) || PlanTier.FREE;
      const isSprintPass = Boolean(sub?.metadata?.isSprintPass);
      const planKey: AdminPlanKey =
        tier === PlanTier.ENTERPRISE
          ? "ENTERPRISE"
          : tier === PlanTier.PRO
          ? isSprintPass
            ? "SPRINT_PASS"
            : sub?.billingCycle === "YEARLY"
            ? "PRO_YEARLY"
            : "PRO_MONTHLY"
          : "FREE";

      return {
        id: uid,
        email: u.email,
        name: u.name || u.email?.split("@")[0] || "User",
        role: u.email?.toLowerCase() === SUPER_ADMIN_EMAIL ? UserRole.ADMIN : (u.role || UserRole.CANDIDATE),
        accountStatus: u.accountStatus || AccountStatus.ACTIVE,
        emailVerified: Boolean(u.emailVerified),
        createdAt: u.createdAt || new Date(),
        lastLoginAt: u.lastLoginAt || null,
        image: u.image || null,
        plan: {
          planKey,
          tier,
          isSprintPass,
          status: sub?.status || SubscriptionStatus.ACTIVE,
          billingCycle: sub?.billingCycle || null,
          currentPeriodEnd: sub?.currentPeriodEnd || null,
          remainingTokens: tok?.remainingTokens ?? PLAN_CONFIG[PlanTier.FREE].tokenAllowance,
          totalAllowance: tok?.totalAllowance ?? PLAN_CONFIG[PlanTier.FREE].tokenAllowance,
        },
      };
    });

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update role of a specific user
   */
  public static async updateUserRole(userId: string, newRole: UserRole) {
    const userColl = this.getUserCollection();
    const query = this.getUserQuery(userId);

    const targetUser = await userColl.findOne(query);

    if (!targetUser) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
    }

    if (targetUser.email?.toLowerCase() === SUPER_ADMIN_EMAIL && newRole !== UserRole.ADMIN) {
      throw new AppError(
        "Super Admin account role cannot be changed",
        HTTP_STATUS.FORBIDDEN,
        ERROR_CODES.FORBIDDEN
      );
    }

    await userColl.updateOne(
      query,
      { $set: { role: newRole, updatedAt: new Date() } }
    );

    return {
      id: userId,
      email: targetUser.email,
      role: newRole,
      updated: true,
    };
  }

  /**
   * Update account status of a user (suspend / activate)
   */
  public static async updateUserStatus(userId: string, newStatus: AccountStatus) {
    const userColl = this.getUserCollection();
    const query = this.getUserQuery(userId);

    const targetUser = await userColl.findOne(query);

    if (!targetUser) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
    }

    if (targetUser.email?.toLowerCase() === SUPER_ADMIN_EMAIL && newStatus !== AccountStatus.ACTIVE) {
      throw new AppError(
        "Super Admin account cannot be suspended or deactivated",
        HTTP_STATUS.FORBIDDEN,
        ERROR_CODES.FORBIDDEN
      );
    }

    await userColl.updateOne(
      query,
      { $set: { accountStatus: newStatus, updatedAt: new Date() } }
    );

    // Invalidate cached auth status so changes take effect immediately
    try {
      await cacheService.del(`auth:status:${userId}`);
      if (targetUser._id) {
        await cacheService.del(`auth:status:${targetUser._id.toString()}`);
      }
      if (targetUser.id) {
        await cacheService.del(`auth:status:${targetUser.id}`);
      }
    } catch (err) {
      console.warn("[AdminService] Cache invalidation warning:", err);
    }

    // Revoke active sessions if account is suspended or deactivated
    if (newStatus !== AccountStatus.ACTIVE && mongoose.connection.db) {
      try {
        const sessionColl = mongoose.connection.db.collection("session");
        const sessionQueries: any[] = [
          { userId },
          { userId: targetUser._id?.toString() },
          { userId: targetUser._id },
        ];
        if (targetUser.id) {
          sessionQueries.push({ userId: targetUser.id });
        }
        if (mongoose.Types.ObjectId.isValid(userId)) {
          sessionQueries.push({ userId: new mongoose.Types.ObjectId(userId) });
        }
        await sessionColl.deleteMany({ $or: sessionQueries });
      } catch (err) {
        console.warn("[AdminService] Could not clear sessions for suspended user:", err);
      }
    }

    return {
      id: userId,
      email: targetUser.email,
      accountStatus: newStatus,
      updated: true,
    };
  }

  /**
   * Manually upgrade or change a user's subscription plan and token allowance from the Admin Panel
   */
  public static async updateUserPlan(
    userId: string,
    planKey: AdminPlanKey,
    adminEmail: string,
    reason?: string
  ) {
    const userColl = this.getUserCollection();
    const targetUser = await userColl.findOne(this.getUserQuery(userId));

    if (!targetUser) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
    }

    const canonicalUserId = targetUser.id || targetUser._id?.toString();
    const { tokenAccount } = await planService.getOrCreateAccount(canonicalUserId);
    const balanceBefore = tokenAccount.remainingTokens;

    const PLAN_PRESETS: Record<
      AdminPlanKey,
      {
        tier: PlanTier;
        billingCycle: "MONTHLY" | "YEARLY" | null;
        daysValid: number | null;
        isSprintPass: boolean;
        cancelAtPeriodEnd: boolean;
        allowance: number;
        label: string;
      }
    > = {
      FREE: {
        tier: PlanTier.FREE,
        billingCycle: null,
        daysValid: null,
        isSprintPass: false,
        cancelAtPeriodEnd: false,
        allowance: PLAN_CONFIG[PlanTier.FREE].tokenAllowance,
        label: PLAN_CONFIG[PlanTier.FREE].name,
      },
      SPRINT_PASS: {
        tier: PlanTier.PRO,
        billingCycle: "MONTHLY",
        daysValid: 7,
        isSprintPass: true,
        cancelAtPeriodEnd: true,
        allowance: BILLING_PLANS.SPRINT_PASS.tokenAllowance,
        label: BILLING_PLANS.SPRINT_PASS.name,
      },
      PRO_MONTHLY: {
        tier: PlanTier.PRO,
        billingCycle: "MONTHLY",
        daysValid: 30,
        isSprintPass: false,
        cancelAtPeriodEnd: false,
        allowance: BILLING_PLANS.PRO_MONTHLY.tokenAllowance,
        label: BILLING_PLANS.PRO_MONTHLY.name,
      },
      PRO_YEARLY: {
        tier: PlanTier.PRO,
        billingCycle: "YEARLY",
        daysValid: 365,
        isSprintPass: false,
        cancelAtPeriodEnd: false,
        allowance: BILLING_PLANS.PRO_YEARLY.tokenAllowance,
        label: BILLING_PLANS.PRO_YEARLY.name,
      },
      ENTERPRISE: {
        tier: PlanTier.ENTERPRISE,
        billingCycle: "YEARLY",
        daysValid: 365,
        isSprintPass: false,
        cancelAtPeriodEnd: false,
        allowance: PLAN_CONFIG[PlanTier.ENTERPRISE].tokenAllowance,
        label: PLAN_CONFIG[PlanTier.ENTERPRISE].name,
      },
    };

    const preset = PLAN_PRESETS[planKey];
    const currentPeriodEnd = preset.daysValid
      ? new Date(Date.now() + preset.daysValid * 24 * 60 * 60 * 1000)
      : null;

    const updatedSubscription = await SubscriptionModel.findOneAndUpdate(
      { userId: canonicalUserId },
      {
        tier: preset.tier,
        status: SubscriptionStatus.ACTIVE,
        billingCycle: preset.billingCycle,
        currentPeriodEnd,
        cancelAtPeriodEnd: preset.cancelAtPeriodEnd,
        $set: {
          "metadata.isSprintPass": preset.isSprintPass,
          "metadata.upgradedByAdminEmail": adminEmail,
          "metadata.adminUpgradeReason": reason || "Admin panel plan update",
          "metadata.lastUpgradedAt": new Date(),
        },
      },
      { new: true, upsert: true }
    );

    const updatedTokens = await TokenAccountModel.findOneAndUpdate(
      { userId: canonicalUserId },
      {
        tier: preset.tier,
        totalAllowance: preset.allowance,
        consumedTokens: 0,
        remainingTokens: preset.allowance + (tokenAccount.bonusTokens || 0),
        lastRefillAt: new Date(),
      },
      { new: true }
    );

    const balanceAfter = updatedTokens?.remainingTokens ?? preset.allowance;

    await TokenUsageLogModel.create({
      userId: canonicalUserId,
      feature: TokenFeature.PLAN_UPGRADE,
      tokensDeducted: 0,
      balanceBefore,
      balanceAfter,
      description: `Admin (${adminEmail}) set plan to ${preset.label}${reason ? ` — ${reason}` : ""}`,
      metadata: {
        planKey,
        tier: preset.tier,
        isSprintPass: preset.isSprintPass,
        upgradedByAdminEmail: adminEmail,
        reason: reason || null,
      },
    });

    return {
      id: canonicalUserId,
      email: targetUser.email,
      plan: {
        planKey,
        tier: preset.tier,
        isSprintPass: preset.isSprintPass,
        status: updatedSubscription.status,
        billingCycle: updatedSubscription.billingCycle || null,
        currentPeriodEnd: updatedSubscription.currentPeriodEnd || null,
        remainingTokens: balanceAfter,
        totalAllowance: preset.allowance,
      },
      updated: true,
    };
  }

  /**
   * Permanently delete a user and cascade cleanup associated records
   */
  public static async deleteUser(userId: string) {
    const userColl = this.getUserCollection();
    const query = this.getUserQuery(userId);

    const targetUser = await userColl.findOne(query);
    if (!targetUser) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
    }

    if (targetUser.email?.toLowerCase() === SUPER_ADMIN_EMAIL) {
      throw new AppError(
        "Super Admin account cannot be deleted",
        HTTP_STATUS.FORBIDDEN,
        ERROR_CODES.FORBIDDEN
      );
    }

    // 1. Delete user from user collection
    await userColl.deleteOne(query);

    // 2. Cascade delete from better-auth session and account collections if connected
    if (mongoose.connection.db) {
      try {
        const sessionColl = mongoose.connection.db.collection("session");
        const accountColl = mongoose.connection.db.collection("account");
        const idQueries: any[] = [{ userId }];
        if (mongoose.Types.ObjectId.isValid(userId)) {
          idQueries.push({ userId: new mongoose.Types.ObjectId(userId) });
        }
        await Promise.all([
          sessionColl.deleteMany({ $or: idQueries }),
          accountColl.deleteMany({ $or: idQueries }),
        ]);
      } catch (err) {
        console.warn("[AdminService] Failed to clean up auth sessions/accounts:", err);
      }
    }

    // 3. Cascade delete associated candidate profile, resumes, and applications
    try {
      await Promise.all([
        ProfileModel.deleteMany({ userId }),
        ResumeModel.deleteMany({ userId }),
        ApplicationModel.deleteMany({ userId }),
      ]);
    } catch (err) {
      console.warn("[AdminService] Non-fatal cascade cleanup error:", err);
    }

    return {
      id: userId,
      email: targetUser.email,
      deleted: true,
    };
  }

  /**
   * List jobs with pagination, source, and moderation filters
   */
  public static async listJobs(query: AdminJobQuery) {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};

    if (query.status) {
      filter.status = query.status;
    }

    if (query.source) {
      filter.sourceType = query.source;
    }

    if (query.search && query.search.trim()) {
      const regex = new RegExp(query.search.trim(), "i");
      filter.$or = [{ title: regex }, { companyName: regex }, { "location.raw": regex }];
    }

    const [total, rawJobs] = await Promise.all([
      JobModel.countDocuments(filter),
      JobModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const jobs = rawJobs.map((j: any) => ({
      id: j._id.toString(),
      title: j.title,
      companyName: j.companyName || "Confidential",
      sourceType: j.sourceType,
      sourceProvider: j.sourceProvider || null,
      sourceUrl: j.sourceUrl || null,
      status: j.status,
      location: j.location?.raw || j.rawLocation || "Remote",
      employmentType: j.employmentType || "full_time",
      createdAt: j.createdAt,
    }));

    return {
      jobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update status of a job
   */
  public static async updateJobStatus(jobId: string, status: JobStatus) {
    const job = await JobModel.findByIdAndUpdate(
      jobId,
      { $set: { status, updatedAt: new Date() } },
      { returnDocument: "after" }
    );

    if (!job) {
      throw new AppError("Job not found", HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
    }

    return {
      id: job._id.toString(),
      status: job.status,
      updated: true,
    };
  }

  /**
   * Delete a job posting
   */
  public static async deleteJob(jobId: string) {
    const deleted = await JobModel.findByIdAndDelete(jobId);
    if (!deleted) {
      throw new AppError("Job not found", HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
    }
    return { id: jobId, deleted: true };
  }

  /**
   * Manually trigger external job ingestion cron cycle
   */
  public static async triggerJobIngestion() {
    const cronService = new JobIngestionCron();
    const result = await cronService.runCycle();
    return {
      message: "External job synchronization completed successfully",
      ...result,
    };
  }

  /**
   * List candidate resumes with ATS scores and parsing status
   */
  public static async listResumes(query: AdminResumeQuery) {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};
    if (query.search && query.search.trim()) {
      const regex = new RegExp(query.search.trim(), "i");
      const userColl = this.getUserCollection();

      // Find matching users by name or email
      const matchedUsers = await userColl
        .find({
          $or: [{ name: regex }, { email: regex }],
        })
        .project({ _id: 1, id: 1 })
        .toArray();

      const matchedUserIds = matchedUsers
        .flatMap((u: any) => [u._id?.toString(), u.id])
        .filter(Boolean);

      const orConditions: any[] = [
        { originalFileName: regex },
        { fileName: regex },
        { title: regex },
        { targetJobTitle: regex },
        { "extractedData.personalInfo.fullName": regex },
        { "extractedData.personalInfo.email": regex },
        { "resumeDocument.personalInfo.fullName": regex },
        { "resumeDocument.personalInfo.email": regex },
      ];

      if (matchedUserIds.length > 0) {
        orConditions.push({ userId: { $in: matchedUserIds } });
      }

      filter.$or = orConditions;
    }

    const [total, rawResumes] = await Promise.all([
      ResumeModel.countDocuments(filter),
      ResumeModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const userIds = Array.from(new Set(rawResumes.map((r: any) => r.userId).filter(Boolean)));
    const queryUserIds: any[] = [];
    for (const uid of userIds) {
      queryUserIds.push(uid);
      if (mongoose.Types.ObjectId.isValid(uid)) {
        queryUserIds.push(new mongoose.Types.ObjectId(uid));
      }
    }

    const userColl = this.getUserCollection();
    const [rawUsers, profiles] = await Promise.all([
      queryUserIds.length > 0
        ? userColl.find({ _id: { $in: queryUserIds } }).toArray()
        : [],
      userIds.length > 0
        ? ProfileModel.find({ userId: { $in: userIds } }).lean()
        : [],
    ]);

    const userMap = new Map<string, any>();
    for (const u of rawUsers) {
      if (u._id) userMap.set(u._id.toString(), u);
      if (u.id) userMap.set(u.id.toString(), u);
    }

    const profileMap = new Map<string, any>();
    for (const p of profiles) {
      if (p.userId) profileMap.set(p.userId.toString(), p);
    }

    const resumes = rawResumes.map((r: any) => {
      const user = userMap.get(r.userId?.toString());
      const profile = profileMap.get(r.userId?.toString());

      const candidateName =
        r.extractedData?.personalInfo?.fullName ||
        r.resumeDocument?.personalInfo?.fullName ||
        user?.name ||
        (user?.email ? user.email.split("@")[0] : "Candidate");

      const candidateEmail =
        r.extractedData?.personalInfo?.email ||
        r.resumeDocument?.personalInfo?.email ||
        user?.email ||
        "N/A";

      const targetRole =
        r.targetJobTitle ||
        profile?.targetRole ||
        r.title ||
        (r.originalFileName ? r.originalFileName.replace(/\.[^/.]+$/, "") : "General Candidate");

      let atsScore = 75;
      try {
        if (r.extractedData || r.rawText) {
          atsScore = resumeAtsEngine.analyze((r.extractedData || {}) as any, r.rawText || "").atsScore || 75;
        }
      } catch {
        atsScore = 75;
      }

      const skillsCount =
        r.extractedData?.skills?.length ||
        r.resumeDocument?.skills?.length ||
        profile?.skills?.length ||
        0;

      const projectsCount =
        r.extractedData?.projects?.length ||
        r.resumeDocument?.projects?.length ||
        profile?.projects?.length ||
        0;

      return {
        id: r._id.toString(),
        userId: r.userId,
        originalName: r.originalFileName || r.fileName || r.title || "resume.pdf",
        targetRole,
        candidateName,
        candidateEmail,
        fileSize: r.fileSize || 0,
        status: r.status,
        atsScore,
        skillsCount,
        projectsCount,
        createdAt: r.createdAt,
      };
    });

    return {
      resumes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
