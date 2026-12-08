import { Schema, model, Document } from "mongoose";

export const LiveInterviewStatus = {
  PENDING: "PENDING",
  SCHEDULED: "SCHEDULED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;

export type LiveInterviewStatus =
  (typeof LiveInterviewStatus)[keyof typeof LiveInterviewStatus];

export interface ILiveInterview extends Document {
  _id: any;
  userId: string;
  candidateName: string;
  candidateEmail: string;
  targetRole: string;
  experienceLevel: string;
  preferredDate: string;
  preferredTimeSlot: string;
  notes?: string;
  status: LiveInterviewStatus;
  scheduledAt?: Date | null;
  interviewerName?: string | null;
  meetingLink?: string | null;
  adminNotes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const liveInterviewSchema = new Schema<ILiveInterview>(
  {
    userId: { type: String, required: true, index: true },
    candidateName: { type: String, required: true, trim: true },
    candidateEmail: { type: String, required: true, trim: true },
    targetRole: { type: String, required: true, trim: true },
    experienceLevel: { type: String, required: true, trim: true },
    preferredDate: { type: String, required: true, trim: true },
    preferredTimeSlot: { type: String, required: true, trim: true },
    notes: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: Object.values(LiveInterviewStatus),
      default: LiveInterviewStatus.PENDING,
      index: true,
    },
    scheduledAt: { type: Date, default: null },
    interviewerName: { type: String, trim: true, default: null },
    meetingLink: { type: String, trim: true, default: null },
    adminNotes: { type: String, trim: true, default: null },
  },
  {
    timestamps: true,
    collection: "live_interviews",
  }
);

liveInterviewSchema.index({ userId: 1, createdAt: -1 });
liveInterviewSchema.index({ status: 1, createdAt: -1 });

export const LiveInterviewModel = model<ILiveInterview>(
  "LiveInterview",
  liveInterviewSchema
);
