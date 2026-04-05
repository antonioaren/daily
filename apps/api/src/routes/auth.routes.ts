import { Router, Request, Response, NextFunction } from "express";
import { registerSchema, loginSchema, refreshSchema } from "@daily/shared";
import { validate } from "../middleware/validate.js";
import { authMiddleware } from "../middleware/auth.js";
import * as authService from "../services/auth.service.js";
import { env } from "../config/env.js";

const router = Router();

router.post(
  "/register",
  validate(registerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const user = await authService.register(email, password);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  "/login",
  validate(loginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  "/refresh",
  validate(refreshSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshToken(refreshToken);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/google",
  authMiddleware,
  (req: Request, res: Response) => {
    const url = authService.getGoogleAuthUrl(req.userId!);
    res.redirect(url);
  },
);

router.get(
  "/google/callback",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code, state: userId } = req.query as {
        code: string;
        state: string;
      };

      if (!code || !userId) {
        res.status(400).json({ error: "Missing code or state" });
        return;
      }

      await authService.handleGoogleCallback(code, userId);
      res.redirect(`${env.FRONTEND_URL}?google=connected`);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
