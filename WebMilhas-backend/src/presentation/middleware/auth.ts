import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export interface AuthPayload {
  sub: string;
  email?: string;
}

export interface RequestWithAuth extends Request {
  userId?: string;
  authPayload?: AuthPayload;
}

/**
 * Optional auth: if a valid Bearer token or cookie is present, sets req.userId.
 * Does not block unauthenticated requests.
 */
export function optionalAuth(req: RequestWithAuth, res: Response, next: NextFunction) {
  const token =
    req.headers.authorization?.replace(/^Bearer\s+/i, "") ||
    (req.cookies?.sb_access_token as string) ||
    (req.cookies?.session as string);

  if (!token || !JWT_SECRET) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    req.userId = decoded.sub;
    req.authPayload = decoded;
  } catch {
    // invalid or expired token – treat as unauthenticated
  }
  next();
}

/**
 * Requires authentication. Returns 401 if no valid user.
 */
export function requireAuth(req: RequestWithAuth, res: Response, next: NextFunction) {
  if (!req.userId) {
    return res.status(401).json({ message: "Não autenticado" });
  }
  next();
}
