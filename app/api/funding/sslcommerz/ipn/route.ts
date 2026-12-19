import { handleSslcommerzCallback } from "@/lib/server/fundings";

export async function POST(request: Request) {
  try {
    await handleSslcommerzCallback(request, "ipn");
  } catch {
    // IPN failures are retried by the gateway; acknowledge receipt regardless.
  }

  return Response.json({ received: true });
}
