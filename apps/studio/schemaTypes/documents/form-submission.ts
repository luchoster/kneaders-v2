import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * A response to a CMS-configured form (`formSection`), written by the web app's
 * `POST /api/forms` route. Everything but `status` and `notes` is read-only.
 */

const statusTitles: Record<string, string> = { new: "New", inProgress: "In progress", done: "Done", spam: "Spam" };
export const formSubmission = defineType({
  name: "formSubmission",
  title: "Form submission",
  type: "document",
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: "status",
      type: "string",
      initialValue: "new",
      options: {
        list: [
          { title: "New", value: "new" },
          { title: "In progress", value: "inProgress" },
          { title: "Done", value: "done" },
          { title: "Spam", value: "spam" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({ name: "notes", title: "Internal notes", type: "text", rows: 3 }),
    defineField({ name: "formName", title: "Form", type: "string", readOnly: true }),
    defineField({ name: "formId", title: "Form ID", type: "string", readOnly: true }),
    defineField({ name: "contactName", title: "Name", type: "string", readOnly: true }),
    defineField({ name: "contactEmail", title: "Email", type: "string", readOnly: true }),
    defineField({ name: "page", title: "Submitted from", type: "string", readOnly: true }),
    defineField({ name: "submittedAt", title: "Submitted", type: "datetime", readOnly: true }),
    defineField({
      name: "entries",
      title: "Answers",
      type: "array",
      readOnly: true,
      of: [
        defineArrayMember({
          name: "formEntry",
          type: "object",
          fields: [
            defineField({ name: "name", title: "Field name", type: "string" }),
            defineField({ name: "label", type: "string" }),
            defineField({ name: "value", type: "text", rows: 2 }),
          ],
          preview: { select: { title: "label", subtitle: "value" } },
        }),
      ],
    }),
    defineField({
      name: "emailStatus",
      title: "Notification email",
      type: "string",
      readOnly: true,
      description: "Whether this submission was also emailed. It is saved here either way.",
      options: {
        list: [
          { title: "Sent", value: "sent" },
          { title: "Failed to send", value: "failed" },
          { title: "Not sent: email is not set up on the website", value: "notConfigured" },
          { title: "Not sent: the form has no email addresses", value: "noRecipients" },
          { title: "Sending…", value: "pending" },
        ],
      },
    }),
    defineField({
      name: "emailedTo",
      title: "Emailed to",
      type: "array",
      readOnly: true,
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "emailError",
      title: "Email error",
      type: "string",
      readOnly: true,
      hidden: ({ document }) => !document?.emailError,
    }),
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "submittedAt", direction: "desc" }] }],
  preview: {
    select: {
      formId: "formId",
      formName: "formName",
      status: "status",
      submittedAt: "submittedAt",
      name: "contactName",
      email: "contactEmail",
      first: "entries.0.value",
      emailStatus: "emailStatus",
    },
    prepare: ({ formId, formName, status, submittedAt, name, email, first, emailStatus }) => ({
      title: name || email || first || formName || formId || "Submission",
      subtitle: [
        formName || formId,
        statusTitles[status] ?? status,
        submittedAt && new Date(submittedAt).toLocaleString(),
        emailStatus === "failed" && "email failed",
      ]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});
