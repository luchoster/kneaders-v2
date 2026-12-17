import "server-only";

/**
 * Sends form notifications through Resend's HTTP API (https://resend.com).
 * Needs `RESEND_API_KEY` and `FORMS_FROM_EMAIL` (an address on a domain
 * verified with Resend, e.g. `Kneaders Website <website@kneaders.com>`).
 */

const apiKey = process.env.RESEND_API_KEY ?? "";
const from = process.env.FORMS_FROM_EMAIL ?? "";

export const isEmailConfigured = Boolean(apiKey && from);

export type EmailResult = { status: "sent" } | { status: "failed"; error: string } | { status: "notConfigured" };

export interface EmailRow {
  label: string;
  value: string;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Header values must stay on one line. */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export async function sendSubmissionEmail({
  to,
  subject,
  intro,
  rows,
  replyTo,
}: {
  to: string[];
  subject: string;
  intro: string;
  rows: EmailRow[];
  replyTo?: string;
}): Promise<EmailResult> {
  if (!isEmailConfigured) return { status: "notConfigured" };

  const text = [intro, "", ...rows.map((r) => `${r.label}:\n${r.value || "—"}\n`)].join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#2b2526">
<p>${escapeHtml(intro)}</p>
<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:640px">
${rows
  .map(
    (r) => `<tr>
<th align="left" valign="top" style="padding:10px 16px 10px 0;border-top:1px solid #e4dccf;width:38%;font-weight:bold">${escapeHtml(r.label)}</th>
<td valign="top" style="padding:10px 0;border-top:1px solid #e4dccf;white-space:pre-wrap">${escapeHtml(r.value || "—")}</td>
</tr>`,
  )
  .join("\n")}
</table>
</div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        subject: oneLine(subject).slice(0, 200),
        text,
        html,
        ...(replyTo ? { reply_to: oneLine(replyTo) } : {}),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return { status: "sent" };
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    return { status: "failed", error: `Email service answered ${res.status}. ${detail}`.trim() };
  } catch (error) {
    return { status: "failed", error: error instanceof Error ? error.message.slice(0, 300) : "Email request failed." };
  }
}
