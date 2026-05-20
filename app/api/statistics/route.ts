import { generateText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

export async function POST(req: Request) {
  const body = await req.json();
  const { city } = body;
  console.log("[/api/statistics] Received request for city:", city);

  if (!city || typeof city !== "string") {
    console.error("[/api/statistics] Validation failed — missing or invalid city");
    return Response.json({ error: "A destination is required." }, { status: 400 });
  }

  console.log("[/api/statistics] Calling Claude for statistics about:", city.trim());
  const { text } = await generateText({
    model: anthropic("claude-sonnet-4-6"),
    system:
      "You are a travel data analyst. Provide realistic, research-based estimates for travel statistics. Always respond with valid JSON only — no markdown, no extra text.",
    prompt: `Provide realistic travel statistics for "${city.trim()}". Use best available estimates — be accurate and specific to this destination.

For "airfareOrigins", choose 3 major international hub cities that are NOT "${city.trim()}" itself. Default to London, Dubai, and Chicago — but if the destination is one of those, replace it with another major hub (e.g. New York, Singapore, or Sydney).

Return a JSON object with exactly this structure:
{
  "hotelPrices": [
    { "tier": "Budget", "usd": 0 },
    { "tier": "Mid-range", "usd": 0 },
    { "tier": "Luxury", "usd": 0 }
  ],
  "spendPerTraveler": [
    { "category": "Accommodation", "usd": 0 },
    { "category": "Food & Drink", "usd": 0 },
    { "category": "Transport", "usd": 0 },
    { "category": "Activities", "usd": 0 },
    { "category": "Shopping", "usd": 0 }
  ],
  "visitorArrivals": [
    { "year": "2019", "millions": 0 },
    { "year": "2020", "millions": 0 },
    { "year": "2021", "millions": 0 },
    { "year": "2022", "millions": 0 },
    { "year": "2023", "millions": 0 },
    { "year": "2024", "millions": 0 }
  ],
  "yoyGrowthRate": [
    { "year": "2020", "rate": 0 },
    { "year": "2021", "rate": 0 },
    { "year": "2022", "rate": 0 },
    { "year": "2023", "rate": 0 },
    { "year": "2024", "rate": 0 }
  ],
  "avgTripLength": 0,
  "airfareOrigins": ["City A", "City B", "City C"],
  "airfareTrends": [
    { "month": "Jan", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "Feb", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "Mar", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "Apr", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "May", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "Jun", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "Jul", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "Aug", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "Sep", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "Oct", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "Nov", "origin1": 0, "origin2": 0, "origin3": 0 },
    { "month": "Dec", "origin1": 0, "origin2": 0, "origin3": 0 }
  ],
  "googleTrends": [
    { "year": "2020", "index": 0 },
    { "year": "2021", "index": 0 },
    { "year": "2022", "index": 0 },
    { "year": "2023", "index": 0 },
    { "year": "2024", "index": 0 }
  ]
}`,
  });

  //console.log("[/api/statistics] Raw model response:", text);

  try {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON object found in response");
    const data = JSON.parse(match[0]);
    console.log("[/api/statistics] Parsed successfully");
    return Response.json(data);
  } catch (err) {
    console.error("[/api/statistics] Parse error:", err, "\nRaw response:", text);
    return Response.json({ error: "Unable to parse statistics. Please try again." }, { status: 500 });
  }
}
