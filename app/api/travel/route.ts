import { generateText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

export async function POST(req: Request) {
  const body = await req.json();
  const { city } = body;
  console.log("[/api/travel] Received request body:", body);

  if (!city || typeof city !== "string") {
    console.error("[/api/travel] Validation failed — missing or invalid city");
    return Response.json({ error: "A destination is required." }, { status: 400 });
  }

  console.log("[/api/travel] Calling Claude for city:", city.trim());
  const { text } = await generateText({
    model: anthropic("claude-sonnet-4-6"),
    system:
      "You are a luxury travel consultant with decades of expertise across the world's finest destinations. You provide sophisticated, curated travel intelligence. Always respond with valid JSON only — no markdown, no extra text.",
    prompt: `A discerning traveller wishes to explore "${city.trim()}".

Return a JSON object with exactly this structure:
{
  "bestTime": ["short bullet point", "short bullet point", "short bullet point"],
  "flights": [
    { "origin": "London or nearest alternative if destination IS London", "airport": "e.g. LHR", "duration": "e.g. 11h 30m" },
    { "origin": "Dubai or nearest alternative if destination IS Dubai", "airport": "e.g. DXB", "duration": "e.g. 4h 10m" },
    { "origin": "Chicago or nearest alternative if destination IS Chicago", "airport": "e.g. ORD", "duration": "e.g. 14h 00m" }
  ],
  "alternatives": [
    { "name": "Destination Name", "description": "One elegant sentence on why it offers a similar experience and what makes it distinct" },
    { "name": "Destination Name", "description": "One elegant sentence on why it offers a similar experience and what makes it distinct" },
    { "name": "Destination Name", "description": "One elegant sentence on why it offers a similar experience and what makes it distinct" }
  ]
}`,
  });

  //console.log("[/api/travel] Raw model response:", text);

  try {
    // Extract the JSON object — handles code fences and any surrounding prose
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON object found in response");
    const data = JSON.parse(match[0]);
    console.log("[/api/travel] Parsed successfully:");
    return Response.json(data);
  } catch (err) {
    console.error("[/api/travel] Parse error:", err, "\nRaw response:", text);
    return Response.json({ error: "Unable to parse travel data. Please try again." }, { status: 500 });
  }
}
