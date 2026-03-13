import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

/**
 * Payment Webhook Handler
 * 
 * Receives async notifications from payment gateways (PagSeguro, etc.)
 * Updates transaction status and triggers business logic.
 * 
 * PagSeguro webhook URL: https://<project>.supabase.co/functions/v1/payment-webhook
 * Configure this URL in PagSeguro dashboard under "Notificações"
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const payload = await req.json();
    const gateway = req.headers.get("x-gateway") || "pagseguro";

    // Log webhook
    await supabase.from("payment_webhook_logs").insert({
      gateway,
      event_type: payload.event || payload.notificationType || "unknown",
      external_id: payload.id || payload.notificationCode || null,
      payload,
    });

    // Process based on gateway
    if (gateway === "pagseguro") {
      await processPagSeguroWebhook(supabase, payload);
    }

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(
      JSON.stringify({ error: "Webhook processing failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function processPagSeguroWebhook(supabase: any, payload: any) {
  // PagSeguro sends different notification formats
  // Adapt based on API version (v4 orders API vs legacy)
  
  const externalId = payload.id || payload.charges?.[0]?.id;
  const status = mapPagSeguroStatus(payload.charges?.[0]?.status || payload.status);

  if (!externalId || !status) return;

  // Find and update transaction
  const { data: tx } = await supabase
    .from("payment_transactions")
    .select("*")
    .eq("external_id", externalId)
    .single();

  if (!tx) {
    console.log("Transaction not found for external_id:", externalId);
    return;
  }

  const updates: Record<string, any> = { status };
  if (status === "completed") {
    updates.paid_at = new Date().toISOString();
  }

  await supabase
    .from("payment_transactions")
    .update(updates)
    .eq("id", tx.id);

  // Business logic on payment completion
  if (status === "completed") {
    const metadata = tx.metadata || {};
    
    // If it's a subscription payment
    if (metadata.plan_id) {
      await supabase
        .from("profiles")
        .update({ subscription_plan: metadata.plan_id })
        .eq("id", tx.user_id);
    }

    // If it's a listing publication fee
    if (tx.listing_id) {
      // Listing is already created, payment confirms it
      console.log("Listing payment confirmed:", tx.listing_id);
    }
  }
}

function mapPagSeguroStatus(pgStatus: string): string {
  const statusMap: Record<string, string> = {
    AUTHORIZED: "completed",
    PAID: "completed",
    AVAILABLE: "completed",
    IN_ANALYSIS: "pending",
    DECLINED: "failed",
    CANCELED: "cancelled",
    WAITING: "pending",
  };
  return statusMap[pgStatus] || "pending";
}
