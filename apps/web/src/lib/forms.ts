import type { FormField } from "@kneaders/content";

/** Name of the hidden "honeypot" form field: people never fill it in, bots usually do. */
export const HONEYPOT = "website";

/** Shared by the form in the browser and by `POST /api/forms`, so both agree on what is asked. */

/**
 * Whether a field is part of the form for the answers given so far. A field
 * with a "show when" rule appears only while the field it points at is itself
 * visible and has one of the listed answers.
 */
export function isFieldVisible(field: FormField, fields: FormField[], values: Record<string, string>, depth = 0): boolean {
  const rule = field.showWhen;
  if (!rule?.field || !rule.values?.length) return true;
  const parent = fields.find((f) => f.name === rule.field);
  // A rule that points at a missing field (or loops) never hides the question.
  if (!parent || depth > 10) return true;
  if (!isFieldVisible(parent, fields, values, depth + 1)) return false;
  return rule.values.includes(values[rule.field] ?? "");
}

/** Every choice of a `select` / `radio`, including grouped ones. */
export function fieldOptions(field: FormField): string[] {
  const grouped = (field.optionGroups ?? []).flatMap((g) => g.options ?? []);
  return grouped.length ? grouped : (field.options ?? []);
}

/** Lowest and highest value of a `scale` field (0–10 unless set otherwise). */
export function scaleRange(field: FormField): { min: number; max: number } {
  const min = Number.isInteger(field.min) ? (field.min as number) : 0;
  const max = Number.isInteger(field.max) && (field.max as number) > min ? (field.max as number) : 10;
  // Keep the row of choices to a sensible length whatever the editor typed.
  return { min, max: Math.min(max, min + 10) };
}
