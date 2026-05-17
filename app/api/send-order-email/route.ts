// app/api/send-order-email/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
import { sendCAPIEvent } from "@/lib/tracking/meta-capi";

const resend = new Resend(process.env.RESEND_API_KEY);

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const EMAIL_TRIGGER_STATUSES = new Set([
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, userId, customerName, totalPrice, status } = body;

    if (!orderId || !userId) {
      return NextResponse.json(
        { error: "Missing orderId or userId" },
        { status: 400 },
      );
    }

    if (!EMAIL_TRIGGER_STATUSES.has(status)) {
      return NextResponse.json({
        skipped: true,
        reason: "Status does not trigger email",
      });
    }

    const { data: authUser, error: authError } =
      await supabaseAdmin.auth.admin.getUserById(userId);

    if (authError || !authUser?.user?.email) {
      console.error("[Auth Error]", authError);
      return NextResponse.json(
        { error: "Could not fetch user email" },
        { status: 500 },
      );
    }

    const customerEmail = authUser.user.email;

    const statusConfig: Record<
      string,
      { subject: string; headline: string; color: string; message: string }
    > = {
      confirmed: {
        subject: `Order Confirmed — #${orderId.slice(0, 8).toUpperCase()} | Nixbird`,
        headline: "আপনার অর্ডার নিশ্চিত হয়েছে!",
        color: "#2563eb",
        message:
          "আপনার অর্ডারটি আমরা পেয়েছি এবং নিশ্চিত করা হয়েছে। শীঘ্রই প্রক্রিয়াকরণ শুরু হবে।",
      },
      shipped: {
        subject: `Order Shipped — #${orderId.slice(0, 8).toUpperCase()} | Nixbird`,
        headline: "আপনার অর্ডার পাঠানো হয়েছে!",
        color: "#0891b2",
        message:
          "আপনার অর্ডারটি ডেলিভারির জন্য পাঠিয়ে দেওয়া হয়েছে। শীঘ্রই পৌঁছে যাবে।",
      },
      delivered: {
        subject: `Order Delivered — #${orderId.slice(0, 8).toUpperCase()} | Nixbird`,
        headline: "অর্ডার পৌঁছে গেছে!",
        color: "#059669",
        message:
          "আপনার অর্ডারটি সফলভাবে ডেলিভারি হয়েছে। ধন্যবাদ আমাদের সাথে কেনাকাটা করার জন্য!",
      },
      cancelled: {
        subject: `Order Cancelled — #${orderId.slice(0, 8).toUpperCase()} | Nixbird`,
        headline: "অর্ডার বাতিল হয়েছে",
        color: "#dc2626",
        message:
          "দুঃখিত, আপনার অর্ডারটি বাতিল করা হয়েছে। কোনো প্রশ্ন থাকলে আমাদের সাথে যোগাযোগ করুন।",
      },
    };

    const config = statusConfig[status];
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nixbird.com";

    const html = buildEmailHtml({
      orderId,
      customerName,
      totalPrice,
      headline: config.headline,
      message: config.message,
      accentColor: config.color,
      status,
      siteUrl,
    });

    const [emailResult] = await Promise.allSettled([
      resend.emails.send({
        from: "Nixbird <orders@nixbird.com>",
        to: customerEmail,
        subject: config.subject,
        html,
        headers: {
          "List-Unsubscribe": `<mailto:support@nixbird.com?subject=unsubscribe>`,
          "X-Entity-Ref-ID": orderId,
        },
      }),

      // Purchase event শুধু "confirmed" status-এ একবারই fire হবে
      status === "confirmed"
        ? sendCAPIEvent({
            eventName: "Purchase",
            eventId: orderId,
            eventSourceUrl: `${siteUrl}/checkout`,
            userData: {
              email: customerEmail,
              externalId: userId,
            },
            customData: {
              orderId,
              value: totalPrice,
              currency: "BDT",
              contentType: "product",
            },
          })
        : Promise.resolve({ success: true }),
    ]);

    if (emailResult.status === "rejected") {
      console.error("[Resend Error]", emailResult.reason);
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 },
      );
    }

    const emailData = emailResult.value;
    if (emailData.error) {
      console.error("[Resend Error]", emailData.error);
      return NextResponse.json(
        { error: emailData.error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, id: emailData.data?.id });
  } catch (err) {
    console.error("[Email Route Error]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

function buildEmailHtml({
  orderId,
  customerName,
  totalPrice,
  headline,
  message,
  accentColor,
  status,
  siteUrl,
}: {
  orderId: string;
  customerName: string;
  totalPrice: number;
  headline: string;
  message: string;
  accentColor: string;
  status: string;
  siteUrl: string;
}) {
  const shortId = orderId.slice(0, 8).toUpperCase();
  const statusLabel: Record<string, string> = {
    confirmed: "নিশ্চিত",
    shipped: "পাঠানো হয়েছে",
    delivered: "ডেলিভারি সম্পন্ন",
    cancelled: "বাতিল",
  };

  const hexToRgb = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r},${g},${b}`;
  };

  const accentRgb = hexToRgb(accentColor);

  return `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>${statusLabel[status] ?? status} | Nixbird</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f4;font-family:'Helvetica Neue',Arial,sans-serif;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;color:#f5f5f4;">
    ${headline} — Order #${shortId} · Nixbird
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f5f5f4;padding:40px 16px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;">

        <!-- Header -->
        <tr><td align="center" style="padding-bottom:28px;">
          <p style="margin:0;font-size:22px;font-weight:300;letter-spacing:0.15em;color:#292524;text-transform:uppercase;">Nixbird</p>
          <div style="width:40px;height:1px;background:${accentColor};margin:10px auto 0;"></div>
        </td></tr>

        <!-- Main Card -->
        <tr><td style="background:#ffffff;border:1px solid #e7e5e4;padding:40px 36px;">

          <!-- Status Badge -->
          <p style="margin:0 0 20px;text-align:center;">
            <span style="display:inline-block;background:rgba(${accentRgb},0.08);color:${accentColor};font-size:11px;letter-spacing:0.12em;text-transform:uppercase;padding:5px 14px;font-weight:500;">
              ${statusLabel[status] ?? status}
            </span>
          </p>

          <!-- Headline -->
          <h1 style="margin:0 0 12px;font-size:26px;font-weight:300;color:#1c1917;text-align:center;">${headline}</h1>
          <p style="margin:0 0 32px;font-size:14px;color:#78716c;line-height:1.7;text-align:center;">${message}</p>

          <div style="border-top:1px solid #e7e5e4;margin-bottom:28px;"></div>

          <!-- Order Details -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding:8px 0;">
                <p style="margin:0;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#a8a29e;">গ্রাহক</p>
                <p style="margin:4px 0 0;font-size:14px;color:#292524;">${customerName || "গেস্ট"}</p>
              </td>
              <td style="padding:8px 0;" align="right">
                <p style="margin:0;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#a8a29e;">অর্ডার নম্বর</p>
                <p style="margin:4px 0 0;font-size:14px;font-family:monospace;color:#292524;">#${shortId}</p>
              </td>
            </tr>
            <tr><td colspan="2" style="padding-top:16px;"><div style="border-top:1px solid #f5f5f4;"></div></td></tr>
            <tr>
              <td style="padding:16px 0 0;">
                <p style="margin:0;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#a8a29e;">মোট পরিমাণ</p>
                <p style="margin:4px 0 0;font-size:20px;font-weight:500;color:#292524;">৳${totalPrice.toLocaleString("en-BD")}</p>
              </td>
            </tr>
          </table>

          <div style="border-top:1px solid #e7e5e4;margin:28px 0;"></div>

          <!-- CTA Button -->
          <p style="margin:0;text-align:center;">
            <a href="${siteUrl}/orders"
              style="display:inline-block;background:${accentColor};color:#ffffff;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;padding:12px 28px;text-decoration:none;font-weight:500;">
              অর্ডার দেখুন
            </a>
          </p>

        </td></tr>

        <!-- Footer -->
        <tr><td align="center" style="padding-top:24px;">
          <p style="margin:0;font-size:11px;color:#a8a29e;">কোনো সমস্যা হলে আমাদের সাথে যোগাযোগ করুন</p>
          <p style="margin:4px 0 0;font-size:11px;color:#a8a29e;">
            <a href="mailto:support@nixbird.com" style="color:#a8a29e;text-decoration:none;">support@nixbird.com</a>
          </p>
          <p style="margin:8px 0 0;font-size:11px;color:#a8a29e;">© ${new Date().getFullYear()} Nixbird. All rights reserved.</p>
          <p style="margin:8px 0 0;font-size:11px;">
            <a href="mailto:support@nixbird.com?subject=unsubscribe" style="color:#a8a29e;text-decoration:underline;">Unsubscribe</a>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
