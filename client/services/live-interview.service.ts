import { apiFetch } from "@/lib/api";

export type LiveInterviewStatus = "PENDING" | "SCHEDULED" | "COMPLETED" | "CANCELLED";

export interface LiveInterviewItem {
  _id: string;
  userId: string;
  candidateName: string;
  candidateEmail: string;
  targetRole: string;
  experienceLevel: string;
  preferredDate: string;
  preferredTimeSlot: string;
  notes?: string;
  status: LiveInterviewStatus;
  scheduledAt?: string | null;
  interviewerName?: string | null;
  meetingLink?: string | null;
  adminNotes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLiveInterviewPayload {
  targetRole: string;
  experienceLevel: string;
  preferredDate: string;
  preferredTimeSlot: string;
  notes?: string;
}

export const liveInterviewService = {
  async createRequest(payload: CreateLiveInterviewPayload): Promise<LiveInterviewItem> {
    const res = await apiFetch<{ success: boolean; data: LiveInterviewItem }>(
      "/api/live-interviews",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },

  async getMyRequests(): Promise<LiveInterviewItem[]> {
    const res = await apiFetch<{ success: boolean; data: LiveInterviewItem[] }>(
      "/api/live-interviews/my"
    );
    return res.data || [];
  },

  async cancelRequest(id: string): Promise<LiveInterviewItem> {
    const res = await apiFetch<{ success: boolean; data: LiveInterviewItem }>(
      `/api/live-interviews/${id}/cancel`,
      {
        method: "PATCH",
      }
    );
    return res.data;
  },
};
