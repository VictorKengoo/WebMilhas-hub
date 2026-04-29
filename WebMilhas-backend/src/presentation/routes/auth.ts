import { Router, Response } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../../infrastructure/db";
import { optionalAuth } from "../middleware/auth";
import type { RequestWithAuth } from "../middleware/auth";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "";
const SALT_ROUNDS = 10;

function cookieOptions(): import("express").CookieOptions {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: "lax",
    secure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

function safeParseNotificationPrefs(json: string | null): unknown {
  if (!json || json.length > 50_000) return null;
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

const signInSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
});

const signUpSchema = z
  .object({
    email: z.string().email("E-mail inválido"),
    password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
    confirmPassword: z.string().optional(),
    fullName: z
      .string()
      .transform((s) => s?.trim() ?? "")
      .pipe(z.string().min(1, "Nome é obrigatório").max(100, "Nome deve ter no máximo 100 caracteres")),
    userType: z.enum(["PF", "PJ"]),
    preferredMode: z.enum(["buyer", "seller"]).optional(),
    termsAccepted: z.boolean().optional(),
  })
  .refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  })
  .refine((data) => data.termsAccepted === true, {
    message: "É necessário aceitar os termos de uso",
    path: ["termsAccepted"],
  });

const resetPasswordSchema = z.object({
  email: z.string().email("E-mail inválido"),
});

function issueToken(userId: string, email: string): string {
  if (!JWT_SECRET) throw new Error("JWT_SECRET not set");
  return jwt.sign(
    { sub: userId, email },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function mapProfileToPayload(profile: { userId: string; email: string; fullName: string | null; displayName: string | null; avatarUrl: string | null; phone: string | null; bio: string | null; userType: string; reputationScore: number; totalReviews: number; totalSales: number; totalPurchases: number; preferredLanguage: string; preferredTheme: string; preferredMode: string; subscriptionPlan: string; credits: number; lancesBalance: number; hasUsedFreeAd: boolean; notificationPreferences: string | null; createdAt: Date; updatedAt: Date }) {
  return {
    id: profile.userId,
    email: profile.email,
    full_name: profile.fullName,
    display_name: profile.displayName,
    avatar_url: profile.avatarUrl,
    phone: profile.phone,
    bio: profile.bio,
    user_type: profile.userType,
    reputation_score: profile.reputationScore,
    total_reviews: profile.totalReviews,
    total_sales: profile.totalSales,
    total_purchases: profile.totalPurchases,
    preferred_language: profile.preferredLanguage,
    preferred_theme: profile.preferredTheme,
    preferred_mode: profile.preferredMode,
    subscription_plan: profile.subscriptionPlan,
    credits: profile.credits,
    lances_balance: profile.lancesBalance,
    has_used_free_ad: profile.hasUsedFreeAd,
    notification_preferences: safeParseNotificationPrefs(profile.notificationPreferences),
    created_at: profile.createdAt,
    updated_at: profile.updatedAt,
  };
}

type AuthAction = "signin" | "signup" | "reset-password";

router.post("/submit", async (req, res: Response) => {
  const { action, ...payload } = req.body as { action?: AuthAction; [k: string]: unknown };

  if (action !== "signin" && action !== "signup" && action !== "reset-password") {
    return res.status(400).json({ message: "Ação inválida" });
  }

  const parsed =
    action === "signin"
      ? signInSchema.safeParse(payload)
      : action === "signup"
        ? signUpSchema.safeParse(payload)
        : resetPasswordSchema.safeParse(payload);

  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return res.status(400).json({
      message: first?.message ?? "Dados inválidos",
      errors: parsed.error.errors,
    });
  }

  if (action === "signin") {
    const data = parsed.data as z.infer<typeof signInSchema>;
    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
      include: { profile: true },
    });
    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: "E-mail ou senha incorretos" });
    }
    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: "E-mail ou senha incorretos" });
    }
    const token = issueToken(user.id, user.email);
    res.cookie("session", token, cookieOptions());
    const profilePayload = user.profile ? mapProfileToPayload(user.profile) : null;
    return res.json({
      action: "signin",
      user: { id: user.id, email: user.email },
      profile: profilePayload,
      token,
    });
  }

  if (action === "signup") {
    const data = parsed.data as z.infer<typeof signUpSchema>;
    const email = data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "E-mail já cadastrado" });
    }
    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        profile: {
          create: {
            email,
            fullName: data.fullName,
            displayName: data.fullName,
            userType: data.userType,
            preferredMode: data.preferredMode ?? "buyer",
          },
        },
      },
      include: { profile: true },
    });
    const token = issueToken(user.id, user.email);
    res.cookie("session", token, cookieOptions());
    const profilePayload = mapProfileToPayload(user.profile!);
    return res.status(201).json({
      action: "signup",
      user: { id: user.id, email: user.email },
      profile: profilePayload,
      token,
    });
  }

  if (action === "reset-password") {
    return res.status(200).json({
      action: "reset-password",
      message: "Se o e-mail estiver cadastrado, você receberá as instruções para redefinir a senha.",
    });
  }

  return res.status(400).json({ message: "Ação inválida" });
});

router.post("/signin", async (req, res: Response) => {
  const parsed = signInSchema.safeParse(req.body);
  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return res.status(400).json({
      message: first?.message ?? "Credenciais inválidas",
      errors: parsed.error.errors,
    });
  }
  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
    include: { profile: true },
  });
  if (!user || !user.passwordHash) {
    return res.status(401).json({ message: "E-mail ou senha incorretos" });
  }
  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ message: "E-mail ou senha incorretos" });
  }
  const token = issueToken(user.id, user.email);
  res.cookie("session", token, cookieOptions());
  const profilePayload = user.profile ? mapProfileToPayload(user.profile) : null;
  return res.json({
    user: { id: user.id, email: user.email },
    profile: profilePayload,
    token,
  });
});

router.post("/signup", async (req, res: Response) => {
  const parsed = signUpSchema.safeParse(req.body);
  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return res.status(400).json({
      message: first?.message ?? "Dados de cadastro inválidos",
      errors: parsed.error.errors,
    });
  }
  const email = parsed.data.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(400).json({ message: "E-mail já cadastrado" });
  }
  const passwordHash = await bcrypt.hash(parsed.data.password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      profile: {
        create: {
          email,
          fullName: parsed.data.fullName,
          displayName: parsed.data.fullName,
          userType: parsed.data.userType,
          preferredMode: parsed.data.preferredMode ?? "buyer",
        },
      },
    },
    include: { profile: true },
  });
  const token = issueToken(user.id, user.email);
  res.cookie("session", token, cookieOptions());
  const profilePayload = mapProfileToPayload(user.profile!);
  return res.status(201).json({
    user: { id: user.id, email: user.email },
    profile: profilePayload,
    token,
  });
});

router.post("/signout", (_req, res) => {
  res.clearCookie("session", { path: "/" });
  return res.status(204).send();
});

router.post("/reset-password", async (req, res: Response) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    const first = parsed.error.errors[0];
    return res.status(400).json({
      message: first?.message ?? "E-mail inválido",
    });
  }
  return res.status(200).json({
    message: "Se o e-mail estiver cadastrado, você receberá as instruções para redefinir a senha.",
  });
});

router.get("/me", optionalAuth, async (req: RequestWithAuth, res: Response) => {
  if (!req.userId) {
    return res.status(200).json({ user: null, profile: null });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: req.userId },
  });
  if (!profile) {
    return res.status(200).json({
      user: { id: req.userId, email: "" },
      profile: null,
    });
  }

  const profilePayload = {
    id: profile.userId,
    email: profile.email,
    full_name: profile.fullName,
    display_name: profile.displayName,
    avatar_url: profile.avatarUrl,
    phone: profile.phone,
    bio: profile.bio,
    user_type: profile.userType,
    reputation_score: profile.reputationScore,
    total_reviews: profile.totalReviews,
    total_sales: profile.totalSales,
    total_purchases: profile.totalPurchases,
    preferred_language: profile.preferredLanguage,
    preferred_theme: profile.preferredTheme,
    preferred_mode: profile.preferredMode,
    subscription_plan: profile.subscriptionPlan,
    credits: profile.credits,
    lances_balance: profile.lancesBalance,
    has_used_free_ad: profile.hasUsedFreeAd,
    notification_preferences: safeParseNotificationPrefs(profile.notificationPreferences),
    created_at: profile.createdAt,
    updated_at: profile.updatedAt,
  };

  return res.status(200).json({
    user: { id: profile.userId, email: profile.email },
    profile: profilePayload,
  });
});

export default router;
