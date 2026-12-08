import { Request, Response } from "express";
import { LiveInterviewService } from "./live-interview.service";
import { successResponse } from "@/core/utils/apiResponse";
import { HTTP_STATUS } from "@/core/constants/http-status";
import {
  createLiveInterviewSchema,
  scheduleLiveInterviewSchema,
  updateLiveInterviewStatusSchema,
  adminLiveInterviewQuerySchema,
} from "./live-interview.dto";

export class LiveInterviewController {
  public static async createRequest(req: Request, res: Response): Promise<void> {
    const user = (req as any).user;
    const input = createLiveInterviewSchema.parse(req.body);
    const result = await LiveInterviewService.createRequest(
      user.id,
      user.name || user.email?.split("@")[0] || "Candidate",
      user.email,
      input
    );
    res.status(HTTP_STATUS.CREATED).json(successResponse(result));
  }

  public static async getMyRequests(req: Request, res: Response): Promise<void> {
    const user = (req as any).user;
    const result = await LiveInterviewService.getMyRequests(user.id);
    res.status(HTTP_STATUS.OK).json(successResponse(result));
  }

  public static async cancelRequest(req: Request, res: Response): Promise<void> {
    const user = (req as any).user;
    const result = await LiveInterviewService.cancelRequest(
      String(req.params.id),
      user.id
    );
    res.status(HTTP_STATUS.OK).json(successResponse(result));
  }

  public static async listAllForAdmin(req: Request, res: Response): Promise<void> {
    const query = adminLiveInterviewQuerySchema.parse(req.query);
    const result = await LiveInterviewService.listAllForAdmin(query);
    res.status(HTTP_STATUS.OK).json(successResponse(result));
  }

  public static async scheduleInterview(req: Request, res: Response): Promise<void> {
    const input = scheduleLiveInterviewSchema.parse(req.body);
    const result = await LiveInterviewService.scheduleInterview(
      String(req.params.id),
      input
    );
    res.status(HTTP_STATUS.OK).json(successResponse(result));
  }

  public static async updateStatus(req: Request, res: Response): Promise<void> {
    const input = updateLiveInterviewStatusSchema.parse(req.body);
    const result = await LiveInterviewService.updateStatus(
      String(req.params.id),
      input
    );
    res.status(HTTP_STATUS.OK).json(successResponse(result));
  }
}
