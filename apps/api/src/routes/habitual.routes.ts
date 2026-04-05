import { Router, Request, Response, NextFunction } from "express";
import { createHabitualSchema, updateHabitualSchema } from "@daily/shared";
import { validate } from "../middleware/validate.js";
import { authMiddleware } from "../middleware/auth.js";
import * as habitualService from "../services/habitual.service.js";

const router = Router();

router.use(authMiddleware);

router.get(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const habituals = await habitualService.getHabituals(req.userId!);
      res.json(habituals);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  "/",
  validate(createHabitualSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const habitual = await habitualService.createHabitual(
        req.userId!,
        req.body,
      );
      res.status(201).json(habitual);
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  "/:id",
  validate(updateHabitualSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const habitual = await habitualService.updateHabitual(
        req.userId!,
        req.params.id,
        req.body,
      );
      res.json(habitual);
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const deleted = await habitualService.deleteHabitual(
        req.userId!,
        req.params.id,
      );
      if (!deleted) {
        res.status(404).json({ error: "Habitual not found" });
        return;
      }
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);

export default router;
