import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendCAPIEvent, CAPIEventPayload } from "@/lib/tracking/meta-capi";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      eventName,
      eventId,
      eventSourceUrl,
      userData = {},
      customData,
    } = body;

    if (!eventName || !eventId) {
      return NextResponse.json(
        { error: "eventName and eventId are required" },
        { status: 400 },
      );
    }

    // IP আর User-Agent server থেকে নেওয়া হচ্ছে
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = req.headers.get("user-agent") || "";

    const payload: CAPIEventPayload = {
      eventName,
      eventId,
      eventSourceUrl,
      userData: {
        ...userData,
        clientIpAddress: ip,
        clientUserAgent: userAgent,
      },
      customData,
      // testEventCode: "TEST12345", // test করার সময় uncomment করো
    };

    const result = await sendCAPIEvent(payload);

    // Supabase এ log রাখা হচ্ছে
    await supabase.from("capi_events").insert({
      event_name: eventName,
      event_id: eventId,
      event_source_url: eventSourceUrl,
      user_ip: ip,
      success: result.success,
      error: result.error ?? null,
      raw_payload: payload,
      created_at: new Date().toISOString(),
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[/api/track]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
