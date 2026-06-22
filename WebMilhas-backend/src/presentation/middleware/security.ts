import rateLimit from "express-rate-limit";

/**
 * Auth endpoints: brute-force / credential stuffing mitigation.
 * Prisma/Postgres: no string concatenation — sempre parâmetros tipados.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Muitas tentativas. Tente novamente em alguns minutos." },
  skipSuccessfulRequests: true,
});

export const strictAuthRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Limite de tentativas de login excedido." },
});

/** Pagamentos e crédito de lances */
export const paymentRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Aguarde antes de nova requisição." },
});

/** API geral (DoS leve) */
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
