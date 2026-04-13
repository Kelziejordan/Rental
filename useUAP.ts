// filepath: src/hooks/useUAP.ts
// UAP Hook — Wires the UI to the Argus AI evaluation layer
// Mandate 1: State Determinism
// Mandate 2: Signal-Driven Asynchrony
// Mandate 5: Domain/State Separation

import { useState, useCallback, useRef } from "react";
import type { RemoteData } from "@/types/state";
import type { ArgusEvaluation } from "@/types/database";
import { ArgusEvaluationSchema } from "@/schemas/inspection.schema";

interface UAPRequest {
  task:
    | "inspection.evaluate"
    | "inspection.summary"
    | "inspection.analyze_risk"
    | "inspection.validate";
  payload: {
    templateId: string;
    results: Record<string, unknown>;
    inspectorName?: string;
    notes?: string;
    photos?: { fieldKey: string; url: string }[];
  };
}

export function useUAP() {
  const [state, setState] = useState<RemoteData<ArgusEvaluation>>({
    status: "idle",
  });

  // Mandate 2: AbortController for cancellation
  const abortControllerRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setState({ status: "idle" });
  }, []);

  const evaluate = useCallback(async (request: UAPRequest) => {
    // Cancel any existing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setState({ status: "loading" });

    const traceId = crypto.randomUUID();

    try {
      const response = await fetch("/api/uap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-trace-id": traceId,
        },
        body: JSON.stringify({
          requestId: crypto.randomUUID(),
          task: request.task,
          payload: request.payload,
          metadata: {
            source: "ArgusInspections",
            timestamp: Date.now(),
            traceId,
          },
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await response.json();
        setState({
          status: "error",
          error: {
            code: "ERR_UAP_REQUEST",
            message: error.result?.message ?? "Request failed",
            timestamp: new Date().toISOString(),
            context: { traceId },
          },
        });
        return;
      }

      const data = await response.json();

      if (data.status === "error") {
        setState({
          status: "error",
          error: {
            code: "ERR_UAP_EVALUATION",
            message: data.result?.message ?? "Evaluation failed",
            timestamp: new Date().toISOString(),
            context: { traceId },
          },
        });
        return;
      }

      // Mandate 8: Validate AI response before entering app state
      const parsed = ArgusEvaluationSchema.safeParse(data.result);

      if (!parsed.success) {
        setState({
          status: "error",
          error: {
            code: "ERR_UAP_INVALID_RESPONSE",
            message: "AI returned an unexpected response format",
            timestamp: new Date().toISOString(),
            context: { traceId, errors: parsed.error.flatten() },
          },
        });
        return;
      }

      setState({ status: "success", data: parsed.data });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setState({ status: "idle" });
        return;
      }

      setState({
        status: "error",
        error: {
          code: "ERR_UAP_NETWORK",
          message:
            error instanceof Error ? error.message : "Network error",
          timestamp: new Date().toISOString(),
          context: { traceId },
        },
      });
    } finally {
      abortControllerRef.current = null;
    }
  }, []);

  return { state, evaluate, cancel };
}
