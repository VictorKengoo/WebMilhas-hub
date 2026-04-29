import { Router, Response } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../../infrastructure/db";
import jwt from "jsonwebtoken";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "";
const SALT_ROUNDS = 10;

function issueToken(userId: string, email: string): string {
  if (!JWT_SECRET) throw new Error("JWT_SECRET not set");
  return jwt.sign({ sub: userId, email }, JWT_SECRET, { expiresIn: "7d" });
}

function cookieOptions(): import("express").CookieOptions {
  const secure = process.env.NODE_ENV === "production";
  return { httpOnly: true, sameSite: "lax", secure, maxAge: 7 * 24 * 60 * 60 * 1000, path: "/" };
}

async function upsertOAuthUser(
  email: string,
  fullName: string,
  preferredMode: "buyer" | "seller",
  userType: "PF" | "PJ"
) {
  const normalized = email.toLowerCase().trim();
  const randomPass = await bcrypt.hash(`oauth_${Date.now()}_${Math.random()}`, SALT_ROUNDS);
  let user = await prisma.user.findUnique({
    where: { email: normalized },
    include: { profile: true },
  });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: normalized,
        passwordHash: randomPass,
        profile: {
          create: {
            email: normalized,
            fullName,
            displayName: fullName.slice(0, 80),
            userType,
            preferredMode,
          },
        },
      },
      include: { profile: true },
    });
  } else if (user.profile) {
    await prisma.profile.update({
      where: { userId: user.id },
      data: {
        displayName: user.profile.displayName || fullName.slice(0, 80),
        fullName: user.profile.fullName || fullName,
      },
    });
    user = await prisma.user.findUnique({
      where: { id: user.id },
      include: { profile: true },
    })!;
  }
  return user!;
}

const googleSchema = z.object({ idToken: z.string().min(10) });

router.post("/google", async (req, res: Response) => {
  const parsed = googleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "idToken inválido" });
  const clientId =
    process.env.GOOGLE_WEB_CLIENT_ID ||
    process.env.GOOGLE_IOS_CLIENT_ID ||
    "";
  if (!clientId) {
    return res.status(503).json({
      message: "Login Google não configurado (GOOGLE_WEB_CLIENT_ID no servidor).",
    });
  }
  try {
    const client = new OAuth2Client(clientId);
    const audience = [
      clientId,
      process.env.GOOGLE_IOS_CLIENT_ID,
      process.env.GOOGLE_ANDROID_CLIENT_ID,
    ].filter(Boolean) as string[];
    const ticket = await client.verifyIdToken({
      idToken: parsed.data.idToken,
      audience: audience.length ? audience : clientId,
    });
    const p = ticket.getPayload();
    if (!p?.email) return res.status(401).json({ message: "Google sem e-mail" });
    const mode = (req.body.preferredMode as string) === "seller" ? "seller" : "buyer";
    const user = await upsertOAuthUser(p.email, p.name || p.email.split("@")[0], mode, "PF");
    const token = issueToken(user.id, user.email);
    res.cookie("session", token, cookieOptions());
    const profile = user.profile!;
    return res.json({
      token,
      user: { id: user.id, email: user.email },
      profile: {
        id: profile.userId,
        email: profile.email,
        full_name: profile.fullName,
        display_name: profile.displayName,
        preferred_mode: profile.preferredMode,
      },
    });
  } catch (e) {
    console.error("oauth google", e);
    return res.status(401).json({ message: "Token Google inválido" });
  }
});

const facebookSchema = z.object({ accessToken: z.string().min(10) });

router.post("/facebook", async (req, res: Response) => {
  const parsed = facebookSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "accessToken inválido" });
  try {
    const r = await fetch(
      `https://graph.facebook.com/me?fields=id,email,name&access_token=${encodeURIComponent(parsed.data.accessToken)}`
    );
    const data = (await r.json()) as { id?: string; email?: string; name?: string; error?: unknown };
    if (!r.ok || data.error || !data.email) {
      return res.status(401).json({ message: "Facebook: e-mail necessário na conta" });
    }
    const mode = (req.body.preferredMode as string) === "seller" ? "seller" : "buyer";
    const user = await upsertOAuthUser(
      data.email,
      data.name || data.email.split("@")[0],
      mode,
      "PF"
    );
    const token = issueToken(user.id, user.email);
    res.cookie("session", token, cookieOptions());
    const profile = user.profile!;
    return res.json({
      token,
      user: { id: user.id, email: user.email },
      profile: {
        id: profile.userId,
        email: profile.email,
        full_name: profile.fullName,
        display_name: profile.displayName,
        preferred_mode: profile.preferredMode,
      },
    });
  } catch (e) {
    console.error("oauth facebook", e);
    return res.status(401).json({ message: "Facebook inválido" });
  }
});

const appleSchema = z.object({
  identityToken: z.string().min(10),
  fullName: z.string().max(100).optional(),
});

router.post("/apple", async (req, res: Response) => {
  const parsed = appleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "identityToken inválido" });
  try {
    const parts = parsed.data.identityToken.split(".");
    if (parts.length < 2) return res.status(400).json({ message: "JWT Apple inválido" });
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString()) as {
      sub?: string;
      email?: string;
    };
    const sub = payload.sub;
    if (!sub) return res.status(401).json({ message: "Apple sem sub" });
    const email =
      payload.email || `apple_${sub.slice(0, 16)}@priv.appleid.local`;
    const name = parsed.data.fullName || email.split("@")[0];
    const mode = (req.body.preferredMode as string) === "seller" ? "seller" : "buyer";
    const user = await upsertOAuthUser(email, name, mode, "PF");
    const token = issueToken(user.id, user.email);
    res.cookie("session", token, cookieOptions());
    const profile = user.profile!;
    return res.json({
      token,
      user: { id: user.id, email: user.email },
      profile: {
        id: profile.userId,
        email: profile.email,
        full_name: profile.fullName,
        display_name: profile.displayName,
        preferred_mode: profile.preferredMode,
      },
    });
  } catch (e) {
    console.error("oauth apple", e);
    return res.status(401).json({ message: "Apple inválido" });
  }
});

export default router;
