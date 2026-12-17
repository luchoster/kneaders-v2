import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { defineArrayMember, defineField, defineType } from "sanity";
import { anchorField, toneField } from "../objects/fields";
import { preview } from "./_preview";

export const formSection = defineType({
  name: "formSection",
  title: "Form",
  type: "object",
  icon: EnvelopeIcon,
  description: "Intro copy (+ optional ticket) with a configurable form.",
  fields: [
    anchorField,
    defineField({
      name: "formId",
      title: "Form ID",
      type: "string",
      description: "Identifies submissions (e.g. catering-inquiry). Lowercase letters, numbers and dashes; unique across the site.",
      validation: (r) =>
        r.required().regex(/^[\w-]{1,100}$/, { name: "form ID", invert: false }).error("Use only letters, numbers, dashes and underscores."),
    }),
    defineField({
      name: "formName",
      title: "Form name",
      type: "string",
      description: 'Plain name used in the notification email and the submissions list, e.g. "Donation request".',
    }),
    defineField({
      name: "notifyEmails",
      title: "Email submissions to",
      type: "array",
      of: [defineArrayMember({ type: "string", validation: (r) => r.email() })],
      description:
        "Every submission is saved under Form submissions and also emailed to these addresses. Leave empty to only save them.",
    }),
    defineField({
      name: "background",
      type: "string",
      initialValue: "tan",
      options: { list: ["tan", "cream"], layout: "radio", direction: "horizontal" },
    }),
    defineField({ name: "headline", type: "splitHeadline", validation: (r) => r.required() }),
    defineField({ name: "body", type: "text", rows: 3 }),
    defineField({ name: "contactLine", type: "string", description: "e.g. email · phone" }),
    defineField({ name: "ticket", type: "ticket" }),
    defineField({
      name: "fields",
      type: "array",
      of: [
        defineArrayMember({
          name: "formField",
          type: "object",
          fields: [
            defineField({ name: "label", type: "string", validation: (r) => r.required() }),
            defineField({
              name: "name",
              title: "Field name",
              type: "string",
              description:
                'Short internal name, unique within this form (e.g. email, location). Use "name" for the person\'s name so it shows in the submissions list.',
              validation: (r) =>
                r.required().regex(/^[A-Za-z][\w-]*$/).error("Start with a letter; use only letters, numbers, dashes and underscores."),
            }),
            defineField({
              name: "kind",
              type: "string",
              initialValue: "text",
              options: {
                list: [
                  { title: "Short text", value: "text" },
                  { title: "Email", value: "email" },
                  { title: "Phone", value: "tel" },
                  { title: "Date", value: "date" },
                  { title: "Number", value: "number" },
                  { title: "Long text", value: "textarea" },
                  { title: "Dropdown", value: "select" },
                  { title: "Choice buttons (pick one)", value: "radio" },
                  { title: "Rating scale (e.g. 0–10)", value: "scale" },
                ],
              },
            }),
            defineField({ name: "help", title: "Help text", type: "string", description: "Optional line under the label." }),
            defineField({
              name: "placeholder",
              type: "string",
              description: 'For a dropdown this is the empty first choice, e.g. "Select a location".',
              hidden: ({ parent }) => parent?.kind === "radio" || parent?.kind === "scale",
            }),
            defineField({
              name: "width",
              type: "string",
              initialValue: "half",
              options: { list: ["half", "full"], layout: "radio", direction: "horizontal" },
              hidden: ({ parent }) => parent?.kind === "radio" || parent?.kind === "scale",
            }),
            defineField({
              name: "options",
              title: "Choices",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              hidden: ({ parent }) => parent?.kind !== "select" && parent?.kind !== "radio",
            }),
            defineField({
              name: "optionGroups",
              title: "Grouped choices",
              description: "For long dropdowns: choices under headings (e.g. bakeries by state). When filled in, these replace Choices.",
              type: "array",
              hidden: ({ parent }) => parent?.kind !== "select",
              of: [
                defineArrayMember({
                  name: "formOptionGroup",
                  title: "Group",
                  type: "object",
                  fields: [
                    defineField({ name: "label", title: "Heading", type: "string", validation: (r) => r.required() }),
                    defineField({ name: "options", title: "Choices", type: "array", of: [defineArrayMember({ type: "string" })] }),
                  ],
                  preview: {
                    select: { title: "label", options: "options" },
                    prepare: ({ title, options }) => ({ title, subtitle: `${options?.length ?? 0} choices` }),
                  },
                }),
              ],
            }),
            defineField({ name: "rows", type: "number", hidden: ({ parent }) => parent?.kind !== "textarea" }),
            defineField({
              name: "min",
              title: "Lowest value",
              type: "number",
              description: "Rating scales start at 0 when left empty.",
              hidden: ({ parent }) => parent?.kind !== "number" && parent?.kind !== "scale",
            }),
            defineField({
              name: "max",
              title: "Highest value",
              type: "number",
              description: "10 when left empty. A scale shows at most 11 choices.",
              hidden: ({ parent }) => parent?.kind !== "scale",
            }),
            defineField({
              name: "lowLabel",
              title: "Caption for the lowest value",
              type: "string",
              description: 'e.g. "Not very likely"',
              hidden: ({ parent }) => parent?.kind !== "scale",
            }),
            defineField({
              name: "highLabel",
              title: "Caption for the highest value",
              type: "string",
              description: 'e.g. "Extremely likely"',
              hidden: ({ parent }) => parent?.kind !== "scale",
            }),
            defineField({ name: "required", type: "boolean", initialValue: false }),
            defineField({
              name: "showWhen",
              title: "Only show this field when…",
              description:
                "Leave empty to always show it. Otherwise the field appears only after the visitor gives one of these answers to another question.",
              type: "object",
              options: { collapsible: true, collapsed: true },
              fields: [
                defineField({
                  name: "field",
                  title: "The answer to (field name)",
                  type: "string",
                  description: "The Field name of a dropdown or choice-buttons question in this form.",
                }),
                defineField({
                  name: "values",
                  title: "Is one of",
                  type: "array",
                  of: [defineArrayMember({ type: "string" })],
                  description: "Type the choices exactly as they are written on that question.",
                }),
              ],
            }),
          ],
          preview: {
            select: { title: "label", kind: "kind", required: "required", when: "showWhen.field", values: "showWhen.values" },
            prepare: ({ title, kind, required, when, values }) => ({
              title,
              subtitle: [kind, required && "required", when && values?.length && `shown when ${when} is ${values.join(" / ")}`]
                .filter(Boolean)
                .join(" · "),
            }),
          },
        }),
      ],
    }),
    defineField({ name: "submitLabel", type: "string", initialValue: "Send", validation: (r) => r.required() }),
    toneField("submitTone", "Submit button color", { initialValue: "red" }),
    defineField({
      name: "successMessage",
      title: "Thank-you message",
      type: "string",
      description: 'Shown after a successful submission. Defaults to "Thanks! Your message was sent."',
    }),
  ],
  preview: preview("Form"),
});
