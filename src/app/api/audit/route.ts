import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 12_000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT = 5;
const attempts = new Map<string, { count: number; resetAt: number }>();
const fields = ["name", "email", "phone", "practiceName", "website", "location", "locations", "monthlyLeads", "responseTime", "leadSource", "tools", "challenge", "goal", "timeline", "consent"] as const;
type Field = typeof fields[number];

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, max) : "";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] || character);
}

function isRateLimited(request: NextRequest) {
  const now = Date.now();
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const key = forwarded || request.headers.get("x-real-ip") || "unknown";
  const current = attempts.get(key);
  if (!current || current.resetAt <= now) { attempts.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS }); return false; }
  current.count += 1;
  if (attempts.size > 500) for (const [ip, entry] of attempts) if (entry.resetAt <= now) attempts.delete(ip);
  return current.count > RATE_LIMIT;
}

export async function POST(request: NextRequest) {
  if (isRateLimited(request)) return NextResponse.json({ message: "Too many requests. Please wait and try again." }, { status: 429, headers: { "Retry-After": "900", "Cache-Control": "no-store" } });
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return NextResponse.json({ message: "Please submit the website form." }, { status: 415 });
  const length = Number(request.headers.get("content-length") || "0");
  if (length > MAX_BODY_BYTES) return NextResponse.json({ message: "The request is too large." }, { status: 413 });
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return NextResponse.json({ message: "Request origin was not accepted." }, { status: 403 });

  let raw: Record<string, unknown>;
  try { raw = await request.json(); } catch { return NextResponse.json({ message: "The form data was invalid." }, { status: 400 }); }
  if (text(raw.companyUrl, 200)) return NextResponse.json({ message: "Your audit request has been received." });

  const data = Object.fromEntries(fields.map(key => [key, text(raw[key], key === "challenge" ? 1000 : key === "goal" ? 600 : 200)])) as Record<Field, string>;
  const required: Field[] = ["name", "email", "practiceName", "website", "location", "locations", "monthlyLeads", "responseTime", "leadSource", "tools", "challenge", "goal", "timeline", "consent"];
  if (required.some(key => !data[key]) || data.challenge.length < 20 || data.goal.length < 15 || data.consent !== "yes") return NextResponse.json({ message: "Please complete every required field." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return NextResponse.json({ message: "Enter a valid work email." }, { status: 400 });
  try { const url = new URL(data.website); if (!["http:", "https:"].includes(url.protocol)) throw new Error(); } catch { return NextResponse.json({ message: "Enter a valid practice website URL." }, { status: 400 }); }

  const apiKey = process.env.RESEND_API_KEY;
  const domain = process.env.RESEND_EMAIL_DOMAIN || "kelvinace.online";
  const recipient = process.env.AUDIT_RECIPIENT_EMAIL || "hello@kelvinace.online";
  if (!apiKey) return NextResponse.json({ message: "Audit delivery is not configured yet. Please email hello@kelvinace.online." }, { status: 503 });

  const rows = fields.filter(key => key !== "consent").map(key => `<tr><th style="text-align:left;padding:8px;border-bottom:1px solid #ddd">${escapeHtml(key)}</th><td style="padding:8px;border-bottom:1px solid #ddd;white-space:pre-wrap">${escapeHtml(data[key] || "—")}</td></tr>`).join("");
  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({ from: `Kelvin Ace Audits <audits@${domain}>`, to: [recipient], replyTo: data.email, subject: `Free audit request — ${data.practiceName}`, html: `<h1>New conversion audit request</h1><p>This submission contains business workflow details only and must not be used to store PHI.</p><table style="border-collapse:collapse;width:100%">${rows}</table>` });
    if (error) throw new Error(error.message);
    return NextResponse.json({ message: "Thank you—your request is in. Kelvin will review it and reply within two business days." });
  } catch (error) {
    console.error("Audit notification failed", error instanceof Error ? error.message : "Unknown Resend error");
    return NextResponse.json({ message: "We could not deliver your request. Please email hello@kelvinace.online." }, { status: 502 });
  }
}
