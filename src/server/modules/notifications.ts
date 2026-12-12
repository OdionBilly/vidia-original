import { db } from "../db";
import { notifications } from "../db/schema";

export type NotificationStatus = "logged" | "sent" | "failed";

export async function sendNotification(input: {
  userId?: string | null;
  recipient: string;
  subject: string;
  body: string;
}) {
  let status: NotificationStatus = "logged";
  if (process.env.RESEND_API_KEY) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "TheNollyWoodHub <notifications@thenollywoodhub.com>",
        to: [input.recipient],
        subject: input.subject,
        text: input.body,
      }),
    });
    status = response.ok ? "sent" : "failed";
  }
  await db.insert(notifications).values({
    userId: input.userId ?? null,
    channel: "email",
    recipient: input.recipient,
    subject: input.subject,
    body: input.body,
    status,
  });
  return status;
}
