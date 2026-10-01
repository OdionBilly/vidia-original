import { NextResponse } from "next/server";
import { completePaystackPayment } from "@/server/modules/billing";
import { verifyWebhookSignature } from "@/server/modules/paystack";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-paystack-signature");
  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ ok: false, error: "Invalid signature." }, { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(raw) as { event?: string; data?: { reference?: string } };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid payload." }, { status: 400 });
  }

  if (event.event !== "charge.success" || !event.data?.reference) {
    return NextResponse.json({ ok: true, data: { ignored: true } });
  }

  const result = await completePaystackPayment(event.data.reference);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
