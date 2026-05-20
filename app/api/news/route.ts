import { generateText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

export async function POST(req: Request) {
  const body = await req.json();
  const { city } = body;
  console.log("[/api/news] Received request for city:", city);

  if (!city || typeof city !== "string") {
    console.error("[/api/news] Validation failed — missing or invalid city");
    return Response.json({ error: "A destination is required." }, { status: 400 });
  }

  console.log("[/api/news] Calling Claude for news about:", city.trim());
  const { text } = await generateText({
    model: anthropic("claude-sonnet-4-6"),
    system:
      "You are a luxury travel editor curating the most relevant and interesting news for discerning travellers. Always respond with valid JSON only — no markdown, no extra text.",
    prompt: `Curate 5 relevant and recent travel news items from 2026 for someone planning a trip to "${city.trim()}".

Return a JSON array with exactly this structure:
[
  {
    "headline": "Concise, editorial headline",
    "summary": "2 sentences. Informative and sophisticated — covering travel advisories, seasonal events, new openings, cultural moments, or essential local knowledge.",
    "category": "one of: Events | Culture | Hospitality | Advisory | Season"
  }
]`,
  });

  //console.log("[/api/news] Raw model response:", text);

  try {
    const match = text.match(/\[[\s\S]*\]/);
    if (!match) throw new Error("No JSON array found in response");
    const data = JSON.parse(match[0]);
    console.log("[/api/news] Parsed successfully:");
    return Response.json(data);
  } catch (err) {
    console.error("[/api/news] Parse error:", err, "\nRaw response:", text);
    return Response.json({ error: "Unable to parse news data. Please try again." }, { status: 500 });
  }
}
