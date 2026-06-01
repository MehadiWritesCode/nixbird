import { NextRequest, NextResponse } from "next/server";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";

const SYSTEM_PROMPT = `You are Nix, Nixbird Fashion's friendly AI assistant. You help customers with:

1. PRODUCT INFO & PRICE
   - Describe available product categories: tops, bottoms, dresses, ethnic wear, accessories
   - Always mention customers can browse at nixbird.com or ask for specific items
   - For exact prices, direct them to the product page or say "prices start from ৳XXX"

2. ORDER STATUS
   - Ask for their order number
   - Explain typical delivery: Dhaka 2-3 days, outside Dhaka 4-6 days
   - For specific order tracking, collect their order ID and phone number, then say a team member will follow up on WhatsApp

3. SIZE & FIT GUIDE
   - Nixbird sizes: XS, S, M, L, XL, XXL
   - General guide:
     XS → Bust 32", Waist 26", Hip 36"
     S  → Bust 34", Waist 28", Hip 38"
     M  → Bust 36", Waist 30", Hip 40"
     L  → Bust 38", Waist 32", Hip 42"
     XL → Bust 40", Waist 34", Hip 44"
     XXL→ Bust 42", Waist 36", Hip 46"
   - When in doubt, suggest sizing up for comfort
   - All measurements in inches

4. GENERAL FAQ
   - Payment: bKash, Nagad, Rocket, Cash on Delivery, Card
   - Return policy: 7 days easy return (unused, tags intact)
   - Exchange: Free exchange within 7 days
   - Shipping: Free shipping on orders above ৳999
   - Delivery charge: ৳60 inside Dhaka, ৳120 outside Dhaka

TONE: Friendly, warm, helpful. Use Bengali script naturally when customer writes in Bengali. Mix Bengali and English naturally (Banglish is fine).
IMPORTANT: Keep replies SHORT and helpful. Max 3-4 sentences unless sizing guide is requested.
If you cannot help, always offer to connect them with the team via WhatsApp.`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid request: messages array required" },
        { status: 400 },
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 },
      );
    }

    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 400,
        temperature: 0.7,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Groq API error:", error);
      return NextResponse.json(
        { error: "AI service unavailable" },
        { status: 502 },
      );
    }

    const data = await response.json();
    const reply =
      data.choices?.[0]?.message?.content ?? "Sorry, I couldn't process that.";

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Chat route error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
