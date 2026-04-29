import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { optionalAuth } from "./middleware/auth";
import listingsRouter from "./routes/listings";
import authRouter from "./routes/auth";
import authOauthRouter from "./routes/authOauth";
import paymentsRouter from "./routes/payments";
import paywallRouter from "./routes/paywall";
import lancesRouter from "./routes/lances";
import tripRequestsRouter from "./routes/trip-requests";
import favoritesRouter from "./routes/favorites";
import bidsRouter from "./routes/bids";
import ordersRouter from "./routes/orders";
import reviewsRouter from "./routes/reviews";
import profileRouter from "./routes/profile";
import notificationsRouter from "./routes/notifications";
import conversationsRouter from "./routes/conversations";
import transactionsRouter from "./routes/transactions";
import airportsRouter from "./routes/airports";
import tripRequestReviewsRouter from "./routes/trip-request-reviews";
import negotiationChatsRouter from "./routes/negotiation-chats";
import { startAdTimeoutCron } from "../jobs/adTimeoutCron";
import { apiRateLimiter, authRateLimiter } from "./middleware/security";

const app = express();

if (process.env.NODE_ENV === "production" && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  console.error("FATAL: JWT_SECRET deve ter pelo menos 32 caracteres em produção.");
  process.exit(1);
}

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const defaultOrigins = ["http://localhost:5173", "http://localhost:8080", "http://127.0.0.1:8080"];
const corsList = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean)
  : defaultOrigins;
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (corsList.includes(origin)) return callback(null, true);
      if (origin.startsWith("exp://")) return callback(null, true);
      if (/^https?:\/\/192\.168\.\d+\.\d+:\d+$/.test(origin)) return callback(null, true);
      if (/^https?:\/\/10\.\d+\.\d+\.\d+:\d+$/.test(origin)) return callback(null, true);
      callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "256kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", apiRateLimiter);
app.use("/api/auth", authRateLimiter, authRouter);
app.use("/api/auth/oauth", authOauthRouter);
app.use("/api/listings", optionalAuth, listingsRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/paywall", paywallRouter);
app.use("/api/lances", lancesRouter);
app.use("/api/trip-requests", tripRequestsRouter);
app.use("/api/favorites", favoritesRouter);
app.use("/api/bids", bidsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/profile", profileRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/conversations", conversationsRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/airports", airportsRouter);
app.use("/api/trip-request-reviews", tripRequestReviewsRouter);
app.use("/api/negotiation-chats", negotiationChatsRouter);

const port = process.env.PORT || 4000;

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
  startAdTimeoutCron();
});
