import mongoose from "mongoose";
import {
  LiveInterviewModel,
  LiveInterviewStatus,
  ILiveInterview,
} from "@/database/models/LiveInterview.model";
import { NotificationModel } from "@/database/models/Notification.model";
import {
  NotificationCategory,
  NotificationPriority,
  UserRole,
} from "@/core/constants/enums";
import { SUPER_ADMIN_EMAIL } from "@/core/auth/middleware/requireRole";
import { sendLiveInterviewScheduledEmail } from "@/core/email/email.service";
import { AppError } from "@/core/utils/AppError";
import { HTTP_STATUS } from "@/core/constants/http-status";
import { ERROR_CODES } from "@/core/constants/error-codes";
import {
  CreateLiveInterviewDto,
  ScheduleLiveInterviewDto,
  UpdateLiveInterviewStatusDto,
  AdminLiveInterviewQueryDto,
} from "./live-interview.dto";

export class LiveInterviewService {
  private static async notifyAdmins(params: {
    title: string;
    message: string;
    actionUrl: string;
    priority?: NotificationPriority;
    metadata?: Record<string, any>;
  }): Promise<void> {
    if (!mongoose.connection.db) return;
    try {
      const userColl = mongoose.connection.db.collection("user");
      const admins = await userColl
        .find({ $or: [{ role: UserRole.ADMIN }, { email: SUPER_ADMIN_EMAIL }] })
        .project({ id: 1, _id: 1 })
        .toArray();

      const adminIds = admins
        .map((a: any) => a.id || a._id?.toString())
        .filter(Boolean);

      if (adminIds.length === 0) return;

      await NotificationModel.insertMany(
        adminIds.map((adminId: string) => ({
          userId: adminId,
          title: params.title,
          message: params.message,
          category: NotificationCategory.SYSTEM,
          priority: params.priority || NotificationPriority.HIGH,
          actionUrl: params.actionUrl,
          metadata: params.metadata || {},
        }))
      );
    } catch (err) {
      console.warn("[LiveInterviewService] Failed to notify admins:", err);
    }
  }

  public static async createRequest(
    userId: string,
    candidateName: string,
    candidateEmail: string,
    input: CreateLiveInterviewDto
  ): Promise<ILiveInterview> {
    const created = await LiveInterviewModel.create({
      userId,
      candidateName,
      candidateEmail,
      targetRole: input.targetRole,
      experienceLevel: input.experienceLevel,
      preferredDate: input.preferredDate,
      preferredTimeSlot: input.preferredTimeSlot,
      notes: input.notes || "",
      status: LiveInterviewStatus.PENDING,
    });

    await this.notifyAdmins({
      title: `New Live Interview Request: ${input.targetRole}`,
      message: `${candidateName} (${candidateEmail}) requested a 1-on-1 live interview for ${input.targetRole} on ${input.preferredDate} (${input.preferredTimeSlot}).`,
      actionUrl: "/admin/dashboard?tab=live-interviews",
      priority: NotificationPriority.HIGH,
      metadata: {
        liveInterviewId: created._id.toString(),
        candidateEmail,
        targetRole: input.targetRole,
      },
    });

    return created;
  }

  public static async getMyRequests(userId: string): Promise<ILiveInterview[]> {
    return await LiveInterviewModel.find({ userId })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  public static async cancelRequest(
    id: string,
    userId: string
  ): Promise<ILiveInterview> {
    const existing = await LiveInterviewModel.findOne({ _id: id, userId });
    if (!existing) {
      throw new AppError(
        "Live interview request not found",
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND
      );
    }

    if (existing.status === LiveInterviewStatus.COMPLETED) {
      throw new AppError(
        "Completed interviews cannot be cancelled",
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.BAD_REQUEST
      );
    }

    existing.status = LiveInterviewStatus.CANCELLED;
    await existing.save();

    await this.notifyAdmins({
      title: `Live Interview Cancelled: ${existing.targetRole}`,
      message: `${existing.candidateName} cancelled their live interview request for ${existing.targetRole}.`,
      actionUrl: "/admin/dashboard?tab=live-interviews",
      priority: NotificationPriority.NORMAL,
      metadata: { liveInterviewId: existing._id.toString() },
    });

    return existing;
  }

  public static async listAllForAdmin(query: AdminLiveInterviewQueryDto) {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};
    if (query.status) {
      filter.status = query.status;
    }
    if (query.search && query.search.trim()) {
      const regex = new RegExp(query.search.trim(), "i");
      filter.$or = [
        { candidateName: regex },
        { candidateEmail: regex },
        { targetRole: regex },
        { interviewerName: regex },
      ];
    }

    const [total, pendingCount, items] = await Promise.all([
      LiveInterviewModel.countDocuments(filter),
      LiveInterviewModel.countDocuments({ status: LiveInterviewStatus.PENDING }),
      LiveInterviewModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    return {
      interviews: items,
      pendingCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public static async scheduleInterview(
    id: string,
    input: ScheduleLiveInterviewDto
  ): Promise<ILiveInterview> {
    const scheduledAt = new Date(input.scheduledAt);
    const updated = await LiveInterviewModel.findByIdAndUpdate(
      id,
      {
        $set: {
          status: LiveInterviewStatus.SCHEDULED,
          scheduledAt,
          interviewerName: input.interviewerName,
          meetingLink: input.meetingLink,
          adminNotes: input.adminNotes || null,
        },
      },
      { new: true }
    );

    if (!updated) {
      throw new AppError(
        "Live interview request not found",
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND
      );
    }

    const formattedDate = scheduledAt.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    });

    await NotificationModel.create({
      userId: updated.userId,
      title: `Live 1-on-1 Interview Confirmed: ${updated.targetRole}`,
      message: `Scheduled with ${input.interviewerName} on ${formattedDate} IST. Open Interview Coach to join.`,
      category: NotificationCategory.SYSTEM,
      priority: NotificationPriority.HIGH,
      actionUrl: "/dashboard/interview-coach",
      metadata: {
        liveInterviewId: updated._id.toString(),
        meetingLink: input.meetingLink,
        scheduledAt: scheduledAt.toISOString(),
      },
    }).catch((err) => {
      console.warn("[LiveInterviewService] Candidate notification failed:", err);
    });

    await sendLiveInterviewScheduledEmail({
      to: updated.candidateEmail,
      name: updated.candidateName,
      targetRole: updated.targetRole,
      interviewerName: input.interviewerName,
      scheduledAt,
      meetingLink: input.meetingLink,
      adminNotes: input.adminNotes,
    });

    return updated;
  }

  public static async updateStatus(
    id: string,
    input: UpdateLiveInterviewStatusDto
  ): Promise<ILiveInterview> {
    const updated = await LiveInterviewModel.findByIdAndUpdate(
      id,
      {
        $set: {
          status: input.status,
          ...(input.adminNotes !== undefined ? { adminNotes: input.adminNotes } : {}),
        },
      },
      { new: true }
    );

    if (!updated) {
      throw new AppError(
        "Live interview request not found",
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.NOT_FOUND
      );
    }

    if (input.status === LiveInterviewStatus.CANCELLED) {
      await NotificationModel.create({
        userId: updated.userId,
        title: `Live Interview Cancelled: ${updated.targetRole}`,
        message:
          input.adminNotes ||
          `Your live interview for ${updated.targetRole} was cancelled by the coordinator.`,
        category: NotificationCategory.SYSTEM,
        priority: NotificationPriority.HIGH,
        actionUrl: "/dashboard/interview-coach",
        metadata: { liveInterviewId: updated._id.toString() },
      }).catch(() => {});
    }

    return updated;
  }
}
