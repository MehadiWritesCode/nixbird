/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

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
  score_a: number;
  score_b: number;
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
  flip: boolean,
): Promise<NormalizedResult | null> {
  const prompt = `You are an expert football jersey analyst with deep knowledge of sportswear.

Compare these two football jerseys:

FIRST: ${first.name} — Price: ${first.price} — Category: ${first.category}
SECOND: ${second.name} — Price: ${second.price} — Category: ${second.category}

IMPORTANT CONTEXT about football fan jerseys:
- Fan versions typically use standard polyester (100% polyester, ~150-160 GSM)
- Nike jerseys (Portugal) use Dri-FIT technology with mesh ventilation
- PSG jerseys (Jordan/Nike) use lightweight polyester with heat-sealed details
- Fan versions have screen-printed badges vs player version's embroidered
- Both are replica quality, not match-worn
- Color vibrancy depends on team colors: Portugal=iconic red, PSG=deep navy/dark blue

Based on the product names above, make SPECIFIC and HONEST assessments.
Do NOT write "Unknown" — always infer based on brand, team, and jersey type.
Score out of 10. Same price = scores should be close but not identical.
Pick genuine winners — do not give all wins to one product.

Respond ONLY in valid JSON (no markdown):
{
  "winner": "FIRST or SECOND",
  "overall_score_first": 7.5,
  "overall_score_second": 7.2,
  "budget_pick": "FIRST or SECOND",
  "premium_pick": "FIRST or SECOND",
  "verdict": "One specific honest sentence.",
  "attributes": [
    { "metric": "Fabric Quality", "first": "specific fabric detail", "second": "specific fabric detail", "winner": "FIRST or SECOND or null" },
    { "metric": "Comfort", "first": "specific comfort detail", "second": "specific comfort detail", "winner": "FIRST or SECOND or null" },
    { "metric": "Color Quality", "first": "specific color detail", "second": "specific color detail", "winner": "FIRST or SECOND or null" },
    { "metric": "Premium Feel", "first": "specific feel detail", "second": "specific feel detail", "winner": "FIRST or SECOND or null" },
    { "metric": "Best For", "first": "specific use case", "second": "specific use case", "winner": "FIRST or SECOND or null" },
    { "metric": "Value at Price", "first": "specific assessment at ${first.price}", "second": "specific assessment at ${second.price}", "winner": "FIRST or SECOND or null" }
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
    if (!response.ok) return null;

    const content = data.choices[0].message.content.trim();
    const clean = content.replace(/```json|```/g, "").trim();
    const raw: RawSuggestion = JSON.parse(clean);

    if (!raw.winner || !raw.verdict || !raw.attributes) return null;

    // Convert FIRST/SECOND → A/B with flip in mind
    const mapWinner = (w: string | null): "A" | "B" | null => {
      if (!w) return null;
      const isFirst = w.toUpperCase() === "FIRST";
      if (flip) return isFirst ? "B" : "A";
      return isFirst ? "A" : "B";
    };

    return {
      winner: mapWinner(raw.winner) ?? "A",
      budget_pick: mapWinner(raw.budget_pick) ?? "A",
      premium_pick: mapWinner(raw.premium_pick) ?? "A",
      score_a: flip ? raw.overall_score_second : raw.overall_score_first,
      score_b: flip ? raw.overall_score_first : raw.overall_score_second,
      verdict: raw.verdict,
      attributes: raw.attributes.map((attr) => ({
        metric: attr.metric,
        a: flip ? attr.second : attr.first || "—",
        b: flip ? attr.first : attr.second || "—",
        winner: mapWinner(attr.winner),
      })),
    };
  } catch {
    return null;
  }
}

function majorityVote(results: NormalizedResult[]) {
  const valid = results.filter(Boolean);
  if (valid.length === 0) return null;

  // Winner by majority
  const winnerVotes = { A: 0, B: 0 };
  const budgetVotes = { A: 0, B: 0 };
  const premiumVotes = { A: 0, B: 0 };

  valid.forEach((r) => {
    winnerVotes[r.winner]++;
    budgetVotes[r.budget_pick]++;
    premiumVotes[r.premium_pick]++;
  });

  // Average scores
  const avg_score_a = valid.reduce((s, r) => s + r.score_a, 0) / valid.length;
  const avg_score_b = valid.reduce((s, r) => s + r.score_b, 0) / valid.length;

  // Attributes: majority vote per metric
  const metrics = valid[0].attributes.map((_, i) => {
    const attrVotes = { A: 0, B: 0, null: 0 };
    valid.forEach((r) => {
      const w = r.attributes[i]?.winner ?? "null";
      attrVotes[w as keyof typeof attrVotes]++;
    });

    const attrWinner =
      attrVotes.A > attrVotes.B ? "A" : attrVotes.B > attrVotes.A ? "B" : null;

    // Use text from the result that matches majority winner
    const representativeResult =
      valid.find((r) => r.attributes[i]?.winner === attrWinner) ?? valid[0];

    return {
      metric: representativeResult.attributes[i].metric,
      a: representativeResult.attributes[i].a,
      b: representativeResult.attributes[i].b,
      winner: attrWinner as "A" | "B" | null,
    };
  });

  // Use verdict from majority winner result
  const majorityWinner = winnerVotes.A >= winnerVotes.B ? "A" : "B";
  const verdictSource =
    valid.find((r) => r.winner === majorityWinner) ?? valid[0];

  return {
    winner: majorityWinner,
    budget_pick: budgetVotes.A >= budgetVotes.B ? "A" : "B",
    premium_pick: premiumVotes.A >= premiumVotes.B ? "A" : "B",
    overall_score_a: Math.round(avg_score_a * 10) / 10,
    overall_score_b: Math.round(avg_score_b * 10) / 10,
    verdict: verdictSource.verdict,
    attributes: metrics,
  };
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

    // 3 parallel calls with different random flips
    const calls = await Promise.all([
      singleCall(productA, productB, false), // original order
      singleCall(productB, productA, true), // flipped
      singleCall(productA, productB, Math.random() > 0.5), // random
    ]);

    console.log("All 3 call results:", JSON.stringify(calls, null, 2));

    const final = majorityVote(calls.filter(Boolean) as NormalizedResult[]);

    if (!final) {
      return NextResponse.json(
        { error: "Failed to get AI analysis" },
        { status: 500 },
      );
    }

    return NextResponse.json(final, { status: 200 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
