import { NextResponse } from "next/server";
import {
  getAppOrigin,
  handleSslcommerzCallback,
} from "@/lib/server/fundings";

async function handle(request: Request) {
  try {
    await handleSslcommerzCallback(request, "cancel");
  } catch {
    // The user still lands back on the funding page with a clear message.
  }

  return NextResponse.redirect(
    new URL("/funding?payment=cancelled", getAppOrigin(request)),
    303,
  );
}

export async function POST(request: Request) {
  return handle(request);
}

export async function GET(request: Request) {
  return handle(request);
}
