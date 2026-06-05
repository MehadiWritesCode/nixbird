import { NextRequest, NextResponse } from "next/server";

type RequestBody = {
  productA?: { name?: string; price?: string; category?: string };
  productB?: { name?: string; price?: string; category?: string };
};

type RawAttribute = {
  metric: string;
  first: string;
  second: string;
  winner: string | null;
};

type RawSuggestion = {
  winner: string;
  overall_score_first: number;
  overall_score_second: number;
  budget_pick: string;
  premium_pick: string;
  verdict: string;
  attributes: RawAttribute[];
};

type NormalizedResult = {
  winner: "A" | "B";
  budget_pick: "A" | "B";
  premium_pick: "A" | "B";
  overall_score_a: number;
  overall_score_b: number;
  verdict: string;
  attributes: {
    metric: string;
    a: string;
    b: string;
    winner: "A" | "B" | null;
  }[];
};

async function singleCall(
  first: { name?: string; price?: string; category?: string },
  second: { name?: string; price?: string; category?: string },
): Promise<NormalizedResult | null> {
  const prompt = `You are an expert product analyst specializing in sportswear and fashion.

Compare these two products:

FIRST: ${first.name} — Price: ${first.price} — Category: ${first.category}
SECOND: ${second.name} — Price: ${second.price} — Category: ${second.category}

Make SPECIFIC and HONEST assessments based on the product names.
Do NOT write "Unknown" — always infer based on brand, team, and product type.
Score out of 10. Same price = scores should be close but not identical.
Pick genuine winners — do not give all wins to one product.

Respond ONLY in valid JSON (no markdown, no extra text):
{
  "winner": "FIRST or SECOND",
  "overall_score_first": 7.5,
  "overall_score_second": 7.2,
  "budget_pick": "FIRST or SECOND",
  "premium_pick": "FIRST or SECOND",
  "verdict": "One specific honest sentence.",
  "attributes": [
    { "metric": "Quality", "first": "specific detail", "second": "specific detail", "winner": "FIRST or SECOND or null" },
    { "metric": "Comfort", "first": "specific detail", "second": "specific detail", "winner": "FIRST or SECOND or null" },
    { "metric": "Design", "first": "specific detail", "second": "specific detail", "winner": "FIRST or SECOND or null" },
    { "metric": "Premium Feel", "first": "specific detail", "second": "specific detail", "winner": "FIRST or SECOND or null" },
    { "metric": "Best For", "first": "specific use case", "second": "specific use case", "winner": null },
    { "metric": "Value at Price", "first": "assessment at ${first.price}", "second": "assessment at ${second.price}", "winner": "FIRST or SECOND or null" }
  ]
}`;

  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 800,
          temperature: 0.3,
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq API error:", data);
      return null;
    }

    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) return null;

    const clean = content.replace(/```json|```/g, "").trim();
    const raw: RawSuggestion = JSON.parse(clean);

    if (!raw.winner || !raw.verdict || !raw.attributes) return null;

    const mapWinner = (w: string | null): "A" | "B" | null => {
      if (!w) return null;
      return w.toUpperCase() === "FIRST" ? "A" : "B";
    };

    return {
      winner: mapWinner(raw.winner) ?? "A",
      budget_pick: mapWinner(raw.budget_pick) ?? "A",
      premium_pick: mapWinner(raw.premium_pick) ?? "A",
      overall_score_a: raw.overall_score_first,
      overall_score_b: raw.overall_score_second,
      verdict: raw.verdict,
      attributes: raw.attributes.map((attr) => ({
        metric: attr.metric,
        a: attr.first || "—",
        b: attr.second || "—",
        winner: mapWinner(attr.winner),
      })),
    };
  } catch (e) {
    console.error("singleCall error:", e);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: RequestBody = await request.json();

    if (!body.productA || !body.productB) {
      return NextResponse.json(
        { error: "Missing productA or productB" },
        { status: 400 },
      );
    }

    const { productA, productB } = body;

    if (!productA.name || !productB.name) {
      return NextResponse.json(
        { error: "Product names are required" },
        { status: 400 },
      );
    }

    const result = await singleCall(productA, productB);

    if (!result) {
      return NextResponse.json(
        { error: "Failed to get AI analysis" },
        { status: 500 },
      );
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 },
      );
    }
    console.error("API route error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
