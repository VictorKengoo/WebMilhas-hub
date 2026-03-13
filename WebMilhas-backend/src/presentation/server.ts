import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { optionalAuth } from "./middleware/auth";
import listingsRouter from "./routes/listings";
import authRouter from "./routes/auth";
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

const app = express();

if (process.env.NODE_ENV === "production" && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  console.error("FATAL: JWT_SECRET deve ter pelo menos 32 caracteres em produção.");
  process.exit(1);
}

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "256kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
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

const port = process.env.PORT || 4000;

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});
