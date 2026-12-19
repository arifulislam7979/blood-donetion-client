import { NextResponse } from "next/server";
import {
  getAppOrigin,
  handleSslcommerzCallback,
} from "@/lib/server/fundings";

async function handle(request: Request) {
  const origin = getAppOrigin(request);
  let paymentStatus = "failed";

  try {
    const outcome = await handleSslcommerzCallback(request, "success");
    if (outcome === "paid") paymentStatus = "success";
  } catch {
    paymentStatus = "failed";
  }

  return NextResponse.redirect(
    new URL(`/funding?payment=${paymentStatus}`, origin),
    303,
  );
}

export async function POST(request: Request) {
  return handle(request);
}

export async function GET(request: Request) {
  return handle(request);
}
