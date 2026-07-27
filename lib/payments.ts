export type PaymentProvider = "card" | "mobile_money" | "cash";

export interface ChargeInput {
  amount: number;
  currency: string;
  provider: PaymentProvider;
  orderId: string;
}

export interface ChargeResult {
  success: boolean;
  transactionId?: string;
  reason?: string;
}

/**
 * Extensible payment entry point. Each provider gets its own module that
 * implements the real API call (Stripe PaymentIntents, a mobile-money
 * charge API, etc.). This demo implementation simulates a network call and
 * always succeeds so the flow can be exercised end-to-end without live
 * credentials — replace the body with a real provider call before going
 * to production, but keep the same signature so callers don't change.
 */
export async function charge(input: ChargeInput): Promise<ChargeResult> {
  switch (input.provider) {
    case "card":
    case "mobile_money":
      await new Promise((resolve) => setTimeout(resolve, 900));
      return { success: true, transactionId: `sim_${Date.now()}` };
    case "cash":
      // Cash is marked paid once staff confirms it at the table — treat as
      // an immediate success here since no online charge is involved.
      return { success: true, transactionId: `cash_${Date.now()}` };
    default:
      return { success: false, reason: "Unsupported payment method." };
  }
}
