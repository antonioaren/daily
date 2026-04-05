import { Router, Request, Response, NextFunction } from "express";
import { authMiddleware } from "../middleware/auth.js";
import * as calendarService from "../services/calendar.service.js";

const router = Router();

router.use(authMiddleware);

router.post(
  "/sync/:taskId",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await calendarService.syncTaskToCalendar(
        req.userId!,
        req.params.taskId,
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  "/sync/:taskId",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await calendarService.removeFromCalendar(
        req.userId!,
        req.params.taskId,
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
