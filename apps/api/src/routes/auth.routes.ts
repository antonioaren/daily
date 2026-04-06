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
  "/google/signin",
  (req: Request, res: Response) => {
    const url = authService.getGoogleAuthUrl({ flow: "signin" });
    res.redirect(url);
  },
);

router.get(
  "/google",
  authMiddleware,
  (req: Request, res: Response) => {
    const url = authService.getGoogleAuthUrl({ flow: "link", userId: req.userId! });
    res.redirect(url);
  },
);

router.get(
  "/google/callback",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code, state: stateStr } = req.query as {
        code: string;
        state: string;
      };

      if (!code || !stateStr) {
        res.redirect(`${env.FRONTEND_URL}/login?error=missing_params`);
        return;
      }

      const state = JSON.parse(stateStr);

      if (state.flow === "signin") {
        const result = await authService.handleGoogleSignIn(code);
        const params = new URLSearchParams({
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        });
        res.redirect(`${env.FRONTEND_URL}/auth/google/callback?${params.toString()}`);
      } else if (state.flow === "link" && state.userId) {
        await authService.handleGoogleCallback(code, state.userId);
        res.redirect(`${env.FRONTEND_URL}/settings?google=connected`);
      } else {
        res.redirect(`${env.FRONTEND_URL}/login?error=invalid_state`);
      }
    } catch (err) {
      res.redirect(`${env.FRONTEND_URL}/login?error=google_auth_failed`);
    }
  },
);

export default router;
