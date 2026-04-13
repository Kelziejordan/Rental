// filepath: src/app/api/uap/status/[taskId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  const traceId = request.headers.get("x-trace-id") ?? crypto.randomUUID();

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { traceId, status: "error", result: { message: "Unauthorized" } },
        { status: 401 }
      );
    }

    const { data: task, error } = await supabase
      .from("uap_tasks")
      .select("*")
      .eq("id", params.taskId)
      .eq("user_id", user.id)
      .single();

    if (error || !task) {
      return NextResponse.json(
        { traceId, status: "error", result: { message: "Task not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      traceId,
      status: "ok",
      result: task,
    });
  } catch (error) {
    return NextResponse.json(
      {
        traceId,
        status: "error",
        result: {
          message:
            error instanceof Error ? error.message : "Internal server error",
        },
      },
      { status: 500 }
    );
  }
}
