import { CogIcon } from "@sanity/icons/Cog";
import { DocumentIcon } from "@sanity/icons/Document";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HomeIcon } from "@sanity/icons/Home";
import { InlineIcon } from "@sanity/icons/Inline";
import { MenuIcon } from "@sanity/icons/Menu";
import { TagIcon } from "@sanity/icons/Tag";
import { WarningOutlineIcon } from "@sanity/icons/WarningOutline";
import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Site settings")
        .icon(CogIcon)
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      S.divider(),
      S.listItem()
        .title("Home page")
        .icon(HomeIcon)
        .child(S.document().schemaType("homePage").documentId("homePage")),
      S.documentTypeListItem("page").title("Pages").icon(DocumentIcon),
      S.documentTypeListItem("post").title("Journal").icon(DocumentTextIcon),
      S.divider(),
      S.listItem()
        .title("Menu")
        .icon(MenuIcon)
        .child(
          S.list()
            .title("Menu")
            .items([
              S.listItem()
                .title("Categories")
                .icon(TagIcon)
                .child(
                  S.documentTypeList("menuCategory")
                    .title("Categories")
                    .defaultOrdering([{ field: "title", direction: "asc" }]),
                ),
              S.listItem()
                .title("Menu items")
                .icon(InlineIcon)
                .child(
                  S.documentTypeList("menuItem")
                    .title("Menu items")
                    .defaultOrdering([{ field: "title", direction: "asc" }]),
                ),
            ]),
        ),
      S.divider(),
      S.listItem()
        .title("Form submissions")
        .icon(EnvelopeIcon)
        .child(async () => {
          // One folder per form that has received anything, named as the form is named on its page.
          const forms = await context
            .getClient({ apiVersion: "2026-09-01" })
            .fetch<{ formId: string; formName?: string }[]>(
              `array::unique(*[_type == "formSubmission" && defined(formId)].formId)[]{
                "formId": @,
                "formName": *[_type == "formSubmission" && formId == ^ && defined(formName)] | order(submittedAt desc)[0].formName
              }`,
            )
            .catch(() => []);
          const newest = [{ field: "submittedAt", direction: "desc" as const }];
          const submissions = (title: string, filter: string, params: Record<string, string> = {}) =>
            S.documentList()
              .title(title)
              .schemaType("formSubmission")
              .apiVersion("2026-09-01")
              .filter(`_type == "formSubmission" && ${filter}`)
              .params(params)
              .defaultOrdering(newest);
          return S.list()
            .title("Form submissions")
            .items([
              S.listItem().title("New").icon(EnvelopeIcon).child(submissions("New", `status == "new"`)),
              S.listItem().title("All submissions").icon(EnvelopeIcon).child(submissions("All submissions", "true")),
              S.listItem()
                .title("Email not delivered")
                .icon(WarningOutlineIcon)
                .child(submissions("Email not delivered", `emailStatus in ["failed", "notConfigured"]`)),
              S.divider(),
              ...forms
                .sort((a, b) => (a.formName || a.formId).localeCompare(b.formName || b.formId))
                .map((form) =>
                  S.listItem()
                    .id(`form-${form.formId}`)
                    .title(form.formName || form.formId)
                    .icon(DocumentTextIcon)
                    .child(submissions(form.formName || form.formId, "formId == $formId", { formId: form.formId })),
                ),
            ]);
        }),
    ]);
