"use client";

import { type CSSProperties, useState } from "react";
import { FieldError, Form, Input, Label, Radio, RadioGroup, Text, TextArea, TextField } from "react-aria-components";
import type { FormField, Keyed } from "@kneaders/content";
import { fieldOptions, HONEYPOT, isFieldVisible, scaleRange } from "@/lib/forms";
import { Button } from "./button";

/** White on cream sections, cream on white ones (`--k-field` is set by <Section>). */
const input =
  "w-full rounded-[4px] border border-k-field-line bg-(--k-field) px-4 py-3.5 font-body text-base text-k-ink transition-colors duration-200 placeholder:text-k-ink-3 focus:border-k-ink";

/** A choice drawn as a chip: outlined until picked, then filled. The radio input inside keeps keyboard and screen-reader behaviour. */
const chip =
  "flex cursor-pointer items-center justify-center border border-k-field-line bg-(--k-field) font-body text-base text-k-ink transition-colors duration-200 hover:border-k-ink data-[selected]:border-k-ink data-[selected]:bg-k-ink data-[selected]:text-k-bg data-[focus-visible]:outline-2 data-[focus-visible]:outline-offset-3 data-[focus-visible]:outline-k-accent";

const help = "type-small text-k-ink-2";
const error = "font-body text-sm text-k-accent";

const autoComplete: Partial<Record<FormField["kind"], string>> = { email: "email", tel: "tel" };

const fieldWidth = (f: FormField) => (f.width === "full" ? "col-span-2" : "col-span-2 sm:col-span-1");

/** Choice fields are always a full row: their options need the room. */
const choiceWidth = "col-span-2";

type Status = "idle" | "sending" | "sent" | "error";

const messages: Record<Status, string> = {
  idle: "",
  sending: "Sending…",
  sent: "Thanks! Your message was sent.",
  error: "Sorry, your message couldn't be sent. Please try again.",
};

/** Answers that other questions can depend on; a select with no empty choice starts on its first option. */
function initialChoices(fields: FormField[]): Record<string, string> {
  const choices: Record<string, string> = {};
  for (const f of fields) {
    if (f.kind === "select" && !f.placeholder) choices[f.name] = fieldOptions(f)[0] ?? "";
  }
  return choices;
}

/**
 * CMS-configured form. Submissions go to `POST /api/forms`, which stores them
 * in Sanity as `formSubmission` documents keyed by `formId` and emails them to
 * the addresses set on the form.
 *
 * Built on React Aria `Form` / `TextField` / `RadioGroup`: every control has an
 * associated label, `required` is exposed to assistive tech, and validation
 * errors are announced and linked through `aria-describedby`. Questions with a
 * "show when" rule are only in the page while their condition holds.
 */
export function InquiryForm({
  formId,
  fields,
  submitLabel,
  successMessage,
  className = "",
}: {
  formId: string;
  fields: Keyed<FormField>[];
  submitLabel: string;
  successMessage?: string;
  className?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [choices, setChoices] = useState(() => initialChoices(fields));
  const choose = (name: string) => (value: string) => setChoices((c) => ({ ...c, [name]: value }));

  async function submit(form: HTMLFormElement) {
    if (status === "sending") return;
    setStatus("sending");
    setMessage(messages.sending);
    setValidationErrors({});
    const values = Object.fromEntries(
      [...new FormData(form).entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]),
    );
    try {
      const res = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formId, page: window.location.pathname, values }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; fieldErrors?: Record<string, string> };
      if (!res.ok) {
        if (data.fieldErrors) setValidationErrors(data.fieldErrors);
        setStatus("error");
        setMessage(data.fieldErrors && data.error ? data.error : messages.error);
        return;
      }
      form.reset();
      setChoices(initialChoices(fields));
      setStatus("sent");
      setMessage(successMessage || messages.sent);
    } catch {
      setStatus("error");
      setMessage(messages.error);
    }
  }

  return (
    <Form
      data-form-id={formId}
      aria-label={`${submitLabel} form`}
      aria-busy={status === "sending"}
      validationErrors={validationErrors}
      className={`grid grid-cols-2 gap-6 ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        void submit(e.currentTarget);
      }}
    >
      {/* Honeypot: off-screen and hidden from assistive tech; real visitors never fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {fields
        .filter((f) => isFieldVisible(f, fields, choices))
        .map((f) => {
          if (f.kind === "radio") {
            return (
              <RadioGroup
                key={f._key}
                name={f.name}
                isRequired={f.required}
                value={choices[f.name] ?? null}
                onChange={choose(f.name)}
                className={`flex flex-col gap-3 ${choiceWidth}`}
              >
                <Label className="type-label">{f.label}</Label>
                {f.help && (
                  <Text slot="description" className={help}>
                    {f.help}
                  </Text>
                )}
                <div className="flex flex-wrap gap-2.5">
                  {fieldOptions(f).map((o) => (
                    <Radio key={o} value={o} className={`${chip} rounded-full px-5 py-2.5`}>
                      {o}
                    </Radio>
                  ))}
                </div>
                <FieldError className={error} />
              </RadioGroup>
            );
          }
          if (f.kind === "scale") {
            const { min, max } = scaleRange(f);
            const steps = Array.from({ length: max - min + 1 }, (_, i) => String(min + i));
            return (
              <RadioGroup
                key={f._key}
                name={f.name}
                isRequired={f.required}
                value={choices[f.name] ?? null}
                onChange={choose(f.name)}
                className={`flex flex-col gap-3 ${choiceWidth}`}
              >
                <Label className="type-label">{f.label}</Label>
                {f.help && <p className={help}>{f.help}</p>}
                <div className="flex max-w-[560px] flex-col gap-2">
                  <div className="grid grid-cols-6 gap-2 sm:[grid-template-columns:repeat(var(--steps),minmax(0,1fr))]" style={{ "--steps": steps.length } as CSSProperties}>
                    {steps.map((n) => (
                      <Radio key={n} value={n} className={`${chip} h-11 rounded-[4px] tabular-nums`}>
                        {n}
                      </Radio>
                    ))}
                  </div>
                  {(f.lowLabel || f.highLabel) && (
                    <Text slot="description" className={`${help} flex justify-between gap-4`}>
                      <span>
                        {f.lowLabel && <span className="sr-only">{min} means </span>}
                        {f.lowLabel}
                      </span>
                      <span className="text-right">
                        {f.highLabel && <span className="sr-only">, {max} means </span>}
                        {f.highLabel}
                      </span>
                    </Text>
                  )}
                </div>
                <FieldError className={error} />
              </RadioGroup>
            );
          }
          if (f.kind === "select") {
            const groups = (f.optionGroups ?? []).filter((g) => g.options?.length);
            return (
              // Native <select>: fully accessible and keeps the OS picker the design already uses.
              <label key={f._key} className={`flex flex-col gap-2 ${fieldWidth(f)}`}>
                <span className="type-label">{f.label}</span>
                {f.help && <span className={help}>{f.help}</span>}
                <select
                  name={f.name}
                  required={f.required}
                  value={choices[f.name] ?? ""}
                  onChange={(e) => choose(f.name)(e.target.value)}
                  className={`${input} appearance-auto`}
                >
                  {f.placeholder && <option value="">{f.placeholder}</option>}
                  {groups.length
                    ? groups.map((g) => (
                        <optgroup key={g._key} label={g.label}>
                          {g.options.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </optgroup>
                      ))
                    : (f.options ?? []).map((o) => <option key={o}>{o}</option>)}
                </select>
                {validationErrors[f.name] && <span className={error}>{validationErrors[f.name]}</span>}
              </label>
            );
          }
          return (
            <TextField
              key={f._key}
              name={f.name}
              type={f.kind === "textarea" ? undefined : f.kind}
              isRequired={f.required}
              autoComplete={autoComplete[f.kind]}
              className={`flex flex-col gap-2 ${fieldWidth(f)}`}
            >
              <Label className="type-label">{f.label}</Label>
              {f.help && (
                <Text slot="description" className={help}>
                  {f.help}
                </Text>
              )}
              {f.kind === "textarea" ? (
                <TextArea rows={f.rows ?? 4} placeholder={f.placeholder} className={`${input} resize-y`} />
              ) : (
                <Input min={f.min} placeholder={f.placeholder} className={input} />
              )}
              <FieldError className={error} />
            </TextField>
          );
        })}
      <div className="col-span-2 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit">{submitLabel}</Button>
        {/* Always mounted so screen readers announce the message when it appears. */}
        <span role="status" className="type-small italic empty:absolute">
          {message}
        </span>
      </div>
    </Form>
  );
}
