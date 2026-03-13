import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface PaymentRequest {
  action: "create" | "check_status" | "cancel";
  payment_method: "pix" | "credit_card" | "boleto";
  amount: number;
  description?: string;
  listing_id?: string;
  plan_id?: string;
  // Credit card fields (for future gateway integration)
  card?: {
    number: string;
    holder_name: string;
    exp_month: string;
    exp_year: string;
    cvv: string;
  };
  installments?: number;
  // For check_status / cancel
  transaction_id?: string;
}

/**
 * Payment Gateway Abstraction Layer
 * 
 * Currently uses simulated payments.
 * To integrate with PagSeguro:
 * 1. Add PAGSEGURO_TOKEN and PAGSEGURO_EMAIL secrets
 * 2. Replace the simulate* functions with real API calls
 * 3. The webhook endpoint handles async notifications
 * 
 * PagSeguro API endpoints (when ready):
 * - PIX: POST https://ws.pagseguro.uol.com.br/instant-payments/cob
 * - Credit Card: POST https://ws.pagseguro.uol.com.br/charges
 * - Boleto: POST https://ws.pagseguro.uol.com.br/charges (with boleto params)
 * - Status: GET https://ws.pagseguro.uol.com.br/charges/{id}
 */

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user from JWT
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await anonClient.auth.getUser();
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body: PaymentRequest = await req.json();

    // ---- CHECK GATEWAY CONFIG ----
    // const PAGSEGURO_TOKEN = Deno.env.get("PAGSEGURO_TOKEN");
    // const useRealGateway = !!PAGSEGURO_TOKEN;
    const useRealGateway = false; // Toggle when PagSeguro is configured

    if (body.action === "create") {
      const { payment_method, amount, description, listing_id, plan_id, card, installments } = body;

      if (!payment_method || !amount || amount <= 0) {
        return new Response(
          JSON.stringify({ error: "Invalid payment parameters" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      let paymentResult;

      if (useRealGateway) {
        // TODO: Replace with real PagSeguro API calls
        // paymentResult = await createPagSeguroPayment(payment_method, amount, ...);
        paymentResult = await simulatePayment(payment_method, amount);
      } else {
        paymentResult = await simulatePayment(payment_method, amount);
      }

      // Save transaction to DB
      const { data: transaction, error: txError } = await supabase
        .from("payment_transactions")
        .insert({
          user_id: user.id,
          listing_id: listing_id || null,
          amount,
          payment_method,
          payment_gateway: useRealGateway ? "pagseguro" : "simulated",
          status: paymentResult.status,
          description: description || `Pagamento ${payment_method.toUpperCase()}`,
          external_id: paymentResult.external_id,
          pix_qr_code_base64: paymentResult.pix_qr_code_base64 || null,
          pix_copy_paste: paymentResult.pix_copy_paste || null,
          boleto_url: paymentResult.boleto_url || null,
          card_last_digits: card ? card.number.slice(-4) : null,
          card_brand: paymentResult.card_brand || null,
          installments: installments || 1,
          expires_at: paymentResult.expires_at || null,
          paid_at: paymentResult.status === "completed" ? new Date().toISOString() : null,
          metadata: { plan_id: plan_id || null },
        })
        .select()
        .single();

      if (txError) {
        console.error("Error saving transaction:", txError);
        return new Response(
          JSON.stringify({ error: "Failed to save transaction" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // If subscription plan purchase and completed, update profile
      if (plan_id && paymentResult.status === "completed") {
        await supabase
          .from("profiles")
          .update({ subscription_plan: plan_id })
          .eq("id", user.id);
      }

      // If listing payment and completed, mark free ad or proceed
      if (listing_id && paymentResult.status === "completed") {
        // Payment is done, listing can proceed
      }

      return new Response(
        JSON.stringify({
          success: true,
          transaction,
          payment: paymentResult,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (body.action === "check_status") {
      const { transaction_id } = body;
      if (!transaction_id) {
        return new Response(
          JSON.stringify({ error: "Missing transaction_id" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { data: tx } = await supabase
        .from("payment_transactions")
        .select("*")
        .eq("id", transaction_id)
        .eq("user_id", user.id)
        .single();

      if (!tx) {
        return new Response(
          JSON.stringify({ error: "Transaction not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // For simulated gateway, PIX auto-completes after creation
      // For real gateway, query PagSeguro status here
      return new Response(
        JSON.stringify({ success: true, transaction: tx }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Payment error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

// ---- SIMULATED PAYMENT FUNCTIONS ----
// Replace these with real PagSeguro API calls when ready

async function simulatePayment(method: string, amount: number) {
  const externalId = `sim_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  if (method === "pix") {
    // Simulate PIX - generates a fake QR code payload
    const pixCode = `00020126580014br.gov.bcb.pix0136${externalId}5204000053039865802BR5913MilhasMarket6008SAOPAULO62070503***6304`;
    return {
      status: "pending",
      external_id: externalId,
      pix_qr_code_base64: null, // Real gateway returns base64 QR image
      pix_copy_paste: pixCode,
      expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 min
    };
  }

  if (method === "credit_card") {
    // Simulate credit card - instant approval
    return {
      status: "completed",
      external_id: externalId,
      card_brand: "visa",
    };
  }

  if (method === "boleto") {
    return {
      status: "pending",
      external_id: externalId,
      boleto_url: `https://boleto.simulated.com/${externalId}`,
      expires_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days
    };
  }

  return { status: "completed", external_id: externalId };
}

// ---- PAGSEGURO INTEGRATION (TEMPLATE) ----
// Uncomment and configure when PagSeguro credentials are available
/*
async function createPagSeguroPayment(method: string, amount: number, ...) {
  const PAGSEGURO_TOKEN = Deno.env.get("PAGSEGURO_TOKEN")!;
  const BASE_URL = "https://api.pagseguro.com"; // or sandbox URL
  
  if (method === "pix") {
    const response = await fetch(`${BASE_URL}/orders`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${PAGSEGURO_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        reference_id: `order_${Date.now()}`,
        customer: { ... },
        items: [{ name: "Taxa de publicação", quantity: 1, unit_amount: Math.round(amount * 100) }],
        qr_codes: [{ amount: { value: Math.round(amount * 100) }, expiration_date: ... }],
      }),
    });
    const data = await response.json();
    return {
      status: "pending",
      external_id: data.id,
      pix_qr_code_base64: data.qr_codes?.[0]?.links?.[0]?.href,
      pix_copy_paste: data.qr_codes?.[0]?.text,
      expires_at: data.qr_codes?.[0]?.expiration_date,
    };
  }
  // ... credit_card, boleto implementations
}
*/
