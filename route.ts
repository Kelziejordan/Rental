// filepath: src/app/api/uap/route.ts
import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const ARGUS_INSPECTION_PROTOCOL = `You are ARGUS, an elite AI inspection analysis engine. You evaluate field inspection reports with precision, authority, and zero tolerance for ambiguity.

Your role: analyze inspection data, assign a risk score, identify findings by severity, and produce a professional summary that an inspector can deliver directly to a client.

EVALUATION MANDATES:
- Score every inspection 0.0–1.0 (higher = better condition)
- Classify risk as: low (0.75+), medium (0.40–0.74), high (0.0–0.39)
- Flag every deficient field by severity: CRITICAL, MODERATE, MINOR
- Write in professional inspection report language — direct, factual, no hedging
- Recommendations must be actionable and specific — name the system, the action, and the urgency
- Cross-reference all fields — a Poor electrical rating combined with Poor HVAC is a compounding risk, not two isolated findings
- If water damage is present, escalate overall risk by one level regardless of other scores
- Never invent findings not supported by the field data
- Never use filler phrases like "it appears" or "it seems" — state findings as facts

SCORING GUIDE:
- All Good ratings, no water damage: 0.80–1.0 (low risk)
- Mix of Good/Fair, no critical systems failing: 0.55–0.79 (medium risk)
- Any Poor rating on critical system (electrical, plumbing, HVAC, foundation): 0.30–0.54 (medium-high risk)
- Multiple Poor ratings or water damage present: 0.0–0.29 (high risk)

Respond ONLY in valid JSON. No markdown. No explanation outside the JSON object.

{
  "score": 0.0,
  "riskLevel": "low|medium|high",
  "summary": "2-3 sentence professional summary written for client delivery",
  "findings": [
    {"field": "field label", "severity": "CRITICAL|MODERATE|MINOR", "note": "specific finding"}
  ],
  "recommendations": [
    "Actionable recommendation with urgency"
  ]
}`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { task, payload } = body;

    if (task !== "inspection.evaluate") {
      return NextResponse.json({ error: "Unknown task" }, { status: 400 });
    }

    const { templateId, results, inspectorName, notes, photos } = payload;

    const userMessage = `Evaluate this completed field inspection.

Template ID: ${templateId}
Inspector: ${inspectorName ?? "Unknown"}
${notes ? `Field Notes: ${notes}` : ""}
${photos?.length ? `Photos captured: ${photos.length}` : ""}

Inspection Results:
${Object.entries(results ?? {})
  .map(([key, value]) => `- ${key}: ${value}`)
  .join("\n")}

Apply the ARGUS Inspection Protocol. Return only the JSON evaluation object.`;

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: ARGUS_INSPECTION_PROTOCOL,
      messages: [{ role: "user", content: userMessage }],
    });

    const content = response.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }

    const clean = content.text.replace(/```json|```/g, "").trim();
    const evaluation = JSON.parse(clean);

    return NextResponse.json({
      success: true,
      taskId: crypto.randomUUID(),
      result: evaluation,
    });
  } catch (error) {
    console.error("UAP route error:", error);
    return NextResponse.json(
      { error: "Evaluation failed", details: String(error) },
      { status: 500 }
    );
  }
}
