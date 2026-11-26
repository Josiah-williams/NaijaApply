import { NextRequest, NextResponse } from "next/server";
import { AgentRequestSchema } from "@/lib/schemas";
import { runAgentLoop } from "@/lib/agent";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parseResult = AgentRequestSchema.safeParse(json);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: parseResult.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join(", "),
          traceLogs: [],
          totalSteps: 0,
        },
        { status: 400 }
      );
    }

    const response = await runAgentLoop(parseResult.data);
    return NextResponse.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json(
      {
        success: false,
        error: message,
        traceLogs: [],
        totalSteps: 0,
      },
      { status: 500 }
    );
  }
}
