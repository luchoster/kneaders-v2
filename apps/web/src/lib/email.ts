import "server-only";
import { createTransport, type Transporter } from "nodemailer";

/**
 * Sends form notifications over SMTP (Amazon SES's SMTP interface, or any
 * other SMTP server). Needs:
 *
 *   SMTP_HOST         e.g. email-smtp.us-west-2.amazonaws.com
 *   SMTP_PORT         587 (STARTTLS, the default) or 465 (TLS from the start)
 *   SMTP_USER         the SES SMTP username (not the AWS access key ID)
 *   SMTP_PASS         the SES SMTP password
 *   FORMS_FROM_EMAIL  an address or domain verified in SES,
 *                     e.g. `Kneaders Website <website@kneaders.com>`
 */

const host = process.env.SMTP_HOST ?? "";
const port = Number(process.env.SMTP_PORT) || 587;
const user = process.env.SMTP_USER ?? "";
const pass = process.env.SMTP_PASS ?? "";
const from = process.env.FORMS_FROM_EMAIL ?? "";

export const isEmailConfigured = Boolean(host && user && pass && from);

/** Created on first use; a serverless instance reuses it for later submissions. */
let transport: Transporter | undefined;
const getTransport = () =>
  (transport ??= createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  }));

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
    await getTransport().sendMail({
      from,
      to,
      subject: oneLine(subject).slice(0, 200),
      text,
      html,
      ...(replyTo ? { replyTo: oneLine(replyTo) } : {}),
    });
    return { status: "sent" };
  } catch (error) {
    return { status: "failed", error: error instanceof Error ? error.message.slice(0, 300) : "The email could not be sent." };
  }
}
