import { z } from "zod";
import { LiveInterviewStatus } from "@/database/models/LiveInterview.model";

export const createLiveInterviewSchema = z.object({
  targetRole: z.string().trim().min(2, "Target role is required").max(120),
  experienceLevel: z.string().trim().min(1, "Experience level is required").max(60),
  preferredDate: z.string().trim().min(4, "Preferred date is required").max(40),
  preferredTimeSlot: z.string().trim().min(2, "Preferred time slot is required").max(60),
  notes: z.string().trim().max(500).optional(),
});

export type CreateLiveInterviewDto = z.infer<typeof createLiveInterviewSchema>;

export const scheduleLiveInterviewSchema = z.object({
  scheduledAt: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Valid scheduled date and time is required",
  }),
  interviewerName: z.string().trim().min(2, "Interviewer name is required").max(120),
  meetingLink: z.string().trim().url("Please enter a valid meeting URL (e.g. Google Meet or Zoom)"),
  adminNotes: z.string().trim().max(500).optional(),
});

export type ScheduleLiveInterviewDto = z.infer<typeof scheduleLiveInterviewSchema>;

export const updateLiveInterviewStatusSchema = z.object({
  status: z.enum([LiveInterviewStatus.COMPLETED, LiveInterviewStatus.CANCELLED]),
  adminNotes: z.string().trim().max(500).optional(),
});

export type UpdateLiveInterviewStatusDto = z.infer<typeof updateLiveInterviewStatusSchema>;

export const adminLiveInterviewQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  status: z
    .enum([
      LiveInterviewStatus.PENDING,
      LiveInterviewStatus.SCHEDULED,
      LiveInterviewStatus.COMPLETED,
      LiveInterviewStatus.CANCELLED,
    ])
    .optional(),
  search: z.string().optional(),
});

export type AdminLiveInterviewQueryDto = z.infer<typeof adminLiveInterviewQuerySchema>;
