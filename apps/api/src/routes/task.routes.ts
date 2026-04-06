import { Router, Request, Response, NextFunction } from "express";
import {
  createTaskSchema,
  updateTaskSchema,
  dateQuerySchema,
  reorderTasksSchema,
} from "@daily/shared";
import { validate } from "../middleware/validate.js";
import { authMiddleware } from "../middleware/auth.js";
import * as taskService from "../services/task.service.js";

const router = Router();

router.use(authMiddleware);

router.get(
  "/",
  validate(dateQuerySchema, "query"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { date } = req.query as { date: string };
      const tasks = await taskService.getTasksByDate(req.userId!, date);
      res.json(tasks);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  "/",
  validate(createTaskSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.createTask(req.userId!, req.body);
      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  },
);

router.put(
  "/reorder",
  validate(reorderTasksSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await taskService.reorderTasks(req.userId!, req.body.taskIds);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  "/:id",
  validate(updateTaskSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.updateTask(
        req.userId!,
        req.params.id,
        req.body,
      );
      res.json(task);
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const deleted = await taskService.deleteTask(
        req.userId!,
        req.params.id,
      );
      if (!deleted) {
        res.status(404).json({ error: "Task not found" });
        return;
      }
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);

export default router;
