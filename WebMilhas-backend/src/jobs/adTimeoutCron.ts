import { runAdTimeoutJob } from "../application/escrowService";

const SEVENTY_TWO_HOURS_MS = 72 * 60 * 60 * 1000;
const ONE_HOUR_MS = 60 * 60 * 1000;

let intervalId: ReturnType<typeof setInterval> | null = null;

/**
 * Every hour: ads OPEN or IN_NEGOTIATION with no buyer interaction for 72h → EXPIRED + refund escrow.
 */
export function startAdTimeoutCron() {
  if (intervalId) return;
  const tick = async () => {
    try {
      const { expiredCount } = await runAdTimeoutJob(SEVENTY_TWO_HOURS_MS);
      if (expiredCount > 0) {
        console.log(`[ad-timeout-cron] expired ${expiredCount} ad(s)`);
      }
    } catch (e) {
      console.error("[ad-timeout-cron]", e);
    }
  };
  void tick();
  intervalId = setInterval(tick, ONE_HOUR_MS);
  console.log("[ad-timeout-cron] scheduled every 1h (72h inactivity → EXPIRED)");
}

export function stopAdTimeoutCron() {
  if (intervalId) clearInterval(intervalId);
  intervalId = null;
}
