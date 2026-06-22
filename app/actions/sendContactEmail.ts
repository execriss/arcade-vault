"use server";

import { headers } from "next/headers";
import { Resend } from "resend";

export type ContactFormData = {
  name: string;
  email: string;
  msg: string;
};

export type SendResult =
  | { ok: true }
  | { ok: false; error: "validation" | "rate_limit" | "send_failed" };

const rateLimitMap = new Map<string, number[]>();

export async function sendContactEmail(
  data: ContactFormData,
): Promise<SendResult> {
  if (!data.name.trim() || !data.email.trim() || !data.msg.trim()) {
    return { ok: false, error: "validation" };
  }

  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for") ?? "unknown";
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 3;

  const timestamps = rateLimitMap.get(ip) ?? [];
  const recent = timestamps.filter((t) => now - t < windowMs);

  if (recent.length >= maxRequests) {
    rateLimitMap.set(ip, recent);
    return { ok: false, error: "rate_limit" };
  }

  recent.push(now);
  rateLimitMap.set(ip, recent);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: "send_failed" };
  }

  const contactEmail =
    process.env.CONTACT_EMAIL ?? "egc.criss@gmail.com";

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: contactEmail,
      replyTo: data.email,
      subject: `Mensaje de ${data.name} desde Arcade Vault`,
      text: `Nombre: ${data.name}\nEmail: ${data.email}\n\nMensaje:\n${data.msg}`,
    });
    return { ok: true };
  } catch {
    return { ok: false, error: "send_failed" };
  }
}
