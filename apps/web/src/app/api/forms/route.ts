import type { FormField } from "@kneaders/content";
import { sendSubmissionEmail } from "@/lib/email";
import { fieldOptions, HONEYPOT, isFieldVisible, scaleRange } from "@/lib/forms";
import { isSanityConfigured } from "@/lib/sanity/env";
import { writeClient, writeToken } from "@/lib/sanity/write-client";

/**
 * Stores a submission of a CMS-configured form (`formSection`) as a
 * `formSubmission` document, then emails it to the addresses set on the form.
 * The form's published definition is the whitelist: only its fields are kept,
 * questions hidden by a "show when" rule are skipped, and required / email /
 * choice / number rules are enforced here as well as in the browser.
 *
 * The submission is saved first, so a failed email never loses an answer; the
 * outcome of the email is recorded on the document.
 */

const MAX_BODY_BYTES = 20_000;
const MAX_LENGTH = { textarea: 5000, other: 500 } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormDefinition {
  formName?: string;
  notifyEmails?: string[];
  fields?: FormField[];
}

const FORM_QUERY = /* groq */ `
*[_type in ["page", "homePage"] && count(sections[_type == "formSection" && formId == $formId]) > 0][0]
  .sections[_type == "formSection" && formId == $formId][0]{
    formName, notifyEmails,
    fields[]{ name, label, kind, options, optionGroups[]{ label, options }, min, max, required, showWhen }
  }`;

type FieldErrors = Record<string, string>;

const json = (body: unknown, status = 200) => Response.json(body, { status });

function validate(field: FormField, value: string): string | null {
  if (!value) return field.required ? "Please fill out this field." : null;
  const max = field.kind === "textarea" ? MAX_LENGTH.textarea : MAX_LENGTH.other;
  if (value.length > max) return `Please keep this under ${max} characters.`;
  if (field.kind === "email" && !EMAIL.test(value)) return "Please enter a valid email address.";
  if (field.kind === "select" || field.kind === "radio") {
    const options = fieldOptions(field);
    if (options.length && !options.includes(value)) return "Please choose an option.";
  }
  if (field.kind === "number") {
    const n = Number(value);
    if (!Number.isFinite(n)) return "Please enter a number.";
    if (field.min != null && n < field.min) return `Please enter ${field.min} or more.`;
  }
  if (field.kind === "scale") {
    const { min, max: top } = scaleRange(field);
    const n = Number(value);
    if (!Number.isInteger(n) || n < min || n > top) return "Please choose an option.";
  }
  return null;
}

/** What is stored and emailed: a grouped choice keeps its heading ("Draper, Utah"), a rating its range. */
function display(field: FormField, value: string): string {
  if (!value) return value;
  if (field.kind === "select") {
    const group = field.optionGroups?.find((g) => g.options?.includes(value));
    if (group?.label) return `${value}, ${group.label}`;
  }
  if (field.kind === "scale") return `${value} out of ${scaleRange(field).max}`;
  return value;
}

/** First answer of a given kind, or with one of the given field names. */
function pick(fields: FormField[], values: Record<string, string>, match: (f: FormField) => boolean) {
  const field = fields.find((f) => match(f) && values[f.name]);
  return field ? values[field.name] : undefined;
}

export async function POST(request: Request) {
  if (!isSanityConfigured || !writeToken) {
    return json({ error: "Form submissions are not configured." }, 503);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: "Submission is too large." }, 413);

  let body: { formId?: unknown; page?: unknown; values?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid submission." }, 400);
  }

  const { formId, page } = body;
  const values = (body.values && typeof body.values === "object" ? body.values : {}) as Record<string, unknown>;
  if (typeof formId !== "string" || !/^[\w-]{1,100}$/.test(formId)) return json({ error: "Unknown form." }, 400);

  // Pretend success so bots get no signal.
  if (typeof values[HONEYPOT] === "string" && values[HONEYPOT]) return json({ ok: true });

  const form = await writeClient.fetch<FormDefinition | null>(FORM_QUERY, { formId });
  const fields = (form?.fields ?? []).filter((f) => f?.name);
  if (!fields.length) return json({ error: "Unknown form." }, 400);

  const answers: Record<string, string> = {};
  for (const field of fields) {
    const value = values[field.name];
    answers[field.name] = typeof value === "string" ? value.trim() : "";
  }

  const asked = fields.filter((field) => isFieldVisible(field, fields, answers));
  const fieldErrors: FieldErrors = {};
  for (const field of asked) {
    const error = validate(field, answers[field.name]);
    if (error) fieldErrors[field.name] = error;
  }
  if (Object.keys(fieldErrors).length) return json({ error: "Please check the highlighted fields.", fieldErrors }, 400);

  const entries = asked.map((field) => ({
    _key: field.name,
    _type: "formEntry",
    name: field.name,
    label: field.label,
    value: display(field, answers[field.name]),
  }));

  const contactEmail = pick(asked, answers, (f) => f.kind === "email");
  const contactName = pick(asked, answers, (f) => /^(name|full[-_]?name|contact[-_]?name)$/i.test(f.name));
  const formName = form?.formName?.trim() || formId;
  const recipients = [...new Set((form?.notifyEmails ?? []).map((e) => e?.trim()).filter((e) => e && EMAIL.test(e)))];
  const pagePath = typeof page === "string" && page.startsWith("/") ? page.slice(0, 200) : undefined;
  const submittedAt = new Date();

  const created = await writeClient.create({
    _type: "formSubmission",
    status: "new",
    formId,
    formName,
    page: pagePath,
    submittedAt: submittedAt.toISOString(),
    contactName,
    contactEmail,
    entries,
    emailStatus: recipients.length ? "pending" : "noRecipients",
    emailedTo: recipients.length ? recipients : undefined,
  });

  if (recipients.length) {
    const result = await sendSubmissionEmail({
      to: recipients,
      subject: `New ${formName} submission${contactName ? ` from ${contactName}` : ""}`,
      intro: `A new "${formName}" form was submitted on the Kneaders website${pagePath ? ` (${pagePath})` : ""}.`,
      rows: entries.filter((e) => e.value).map((e) => ({ label: e.label, value: e.value })),
      replyTo: contactEmail,
    });
    // The answers are already saved; a problem here is recorded, not shown to the visitor.
    await writeClient
      .patch(created._id)
      .set({ emailStatus: result.status, ...(result.status === "failed" ? { emailError: result.error } : {}) })
      .commit()
      .catch(() => undefined);
    if (result.status !== "sent") {
      console.error(`[forms] "${formId}" submission ${created._id} saved, but the email was not sent: ${result.status}`);
    }
  }

  return json({ ok: true });
}
