import { Router } from "express";
import { LiveInterviewController } from "./live-interview.controller";
import { requireAuth } from "@/core/auth/middleware/requireAuth";
import { asyncHandler } from "@/core/utils/asyncHandler";

const candidateRouter = Router();
candidateRouter.use(requireAuth);

candidateRouter.post("/", asyncHandler(LiveInterviewController.createRequest));
candidateRouter.get("/my", asyncHandler(LiveInterviewController.getMyRequests));
candidateRouter.patch("/:id/cancel", asyncHandler(LiveInterviewController.cancelRequest));

const adminRouter = Router();
adminRouter.get("/", asyncHandler(LiveInterviewController.listAllForAdmin));
adminRouter.patch("/:id/schedule", asyncHandler(LiveInterviewController.scheduleInterview));
adminRouter.patch("/:id/status", asyncHandler(LiveInterviewController.updateStatus));

export const liveInterviewRouter = candidateRouter;
export const adminLiveInterviewRouter = adminRouter;
