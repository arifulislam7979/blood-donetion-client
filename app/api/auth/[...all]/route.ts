import { auth } from "@/lib/auth";
import { connectMongo } from "@/lib/server/mongodb";
import { toNextJsHandler } from "better-auth/next-js";

const handlers = toNextJsHandler(auth);

async function runWithDatabase(
  request: Request,
  handler: (request: Request) => Promise<Response>,
): Promise<Response> {
  try {
    await connectMongo();
  } catch (error) {
    console.error("MongoDB connection failed for auth request.", error);
    return Response.json(
      { error: "Authentication service is temporarily unavailable. Please try again." },
      { status: 503 },
    );
  }

  return handler(request);
}

export function GET(request: Request) {
  return runWithDatabase(request, handlers.GET);
}

export function POST(request: Request) {
  return runWithDatabase(request, handlers.POST);
}
