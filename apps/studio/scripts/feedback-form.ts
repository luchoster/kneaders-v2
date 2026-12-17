/**
 * One-off: sets up the form notifications and the guest feedback form.
 *
 *   pnpm --filter @kneaders/studio exec sanity exec scripts/feedback-form.ts --with-user-token
 *   … add `-- --dry-run` to print what would change without writing.
 *
 * 1. Donation request form: sets its name and "Email submissions to" on the
 *    published page (and on its draft, if one exists).
 * 2. Contact page: writes a DRAFT with a heading and the feedback form (the
 *    survey that used to be a Google Form). Review and publish it in the Studio
 *    once the website with the new form fields is deployed.
 *
 * Only fills what is missing, so it is safe to re-run.
 */
import { seed } from "@kneaders/content";
import { getCliClient } from "sanity/cli";

const DRY_RUN = process.argv.includes("--dry-run");
const NOTIFY = ["feedback@kneaders.com"];
const client = getCliClient({ apiVersion: "2026-09-01" }).withConfig({ perspective: "raw" });

type Section = { _key: string; _type: string; formId?: string; notifyEmails?: string[]; formName?: string };
type Page = { _id: string; _type: string; title?: string; seo?: object; sections?: Section[]; [k: string]: unknown };

/* ---------------------------------------------------------------- */
/* 1. Donation request form                                         */
/* ---------------------------------------------------------------- */

const donationPages = await client.fetch<Page[]>(
  `*[_type == "page" && count(sections[_type == "formSection" && formId == "donation-request"]) > 0]`,
);
for (const page of donationPages) {
  const form = page.sections?.find((s) => s._type === "formSection" && s.formId === "donation-request");
  if (!form) continue;
  const set: Record<string, unknown> = {};
  if (!form.notifyEmails?.length) set[`sections[_key=="${form._key}"].notifyEmails`] = NOTIFY;
  if (!form.formName) set[`sections[_key=="${form._key}"].formName`] = "Donation request";
  if (!Object.keys(set).length) {
    console.log(`${page._id}: donation form already set up`);
    continue;
  }
  console.log(`${page._id}: setting`, set);
  if (!DRY_RUN) await client.patch(page._id).set(set).commit();
}
if (!donationPages.length) console.log('No page has a form with the ID "donation-request": nothing set.');

/* ---------------------------------------------------------------- */
/* 2. Feedback form on the Contact page                             */
/* ---------------------------------------------------------------- */

const { fields, ...form } = seed.feedbackForm;
const feedbackSection = {
  ...form,
  _key: "feedback-form",
  headline: { _type: "splitHeadline", ...form.headline },
  notifyEmails: NOTIFY,
  fields: fields.map(({ optionGroups, ...field }) => ({
    ...field,
    _type: "formField",
    ...(optionGroups ? { optionGroups: optionGroups.map((g) => ({ ...g, _type: "formOptionGroup" })) } : {}),
  })),
};
const heroSection = {
  _key: "contact-hero",
  _type: "pageHero",
  layout: "textOnly",
  size: "large",
  eyebrow: "Contact & feedback",
  headline: { _type: "splitHeadline", lead: "We'd love", leadTone: "sage", rest: "to hear from you.", restTone: "black" },
  body: "Whether it was a visit to one of our bakeries, an online order or something on this website, tell us about it below.",
};

const contactPages = await client.fetch<Page[]>(`*[_type == "page" && slug.current == "contact"]`);
const published = contactPages.find((p) => !p._id.startsWith("drafts."));
const draft = contactPages.find((p) => p._id.startsWith("drafts."));
const base = draft ?? published;

if (!base) {
  console.log('No page with the slug "contact": the feedback form was not added.');
} else if (base.sections?.some((s) => s._type === "formSection" && s.formId === feedbackSection.formId)) {
  console.log(`${base._id}: already has the feedback form`);
} else {
  const { _rev, _updatedAt, _createdAt, ...rest } = base as Page & Record<string, unknown>;
  void _rev, _updatedAt, _createdAt;
  const sections = [...(base.sections ?? [])];
  if (!sections.some((s) => s._type === "pageHero")) sections.push(heroSection);
  sections.push(feedbackSection as unknown as Section);
  const next = {
    ...rest,
    _id: draft?._id ?? `drafts.${base._id}`,
    seo: base.seo ?? {
      title: "Contact & Feedback",
      description: "Share a compliment, question or concern with Kneaders Bakery & Café. Tell us about a bakery visit, an online order or this website.",
    },
    sections,
  };
  console.log(`${next._id}: writing draft with ${sections.length} sections (${feedbackSection.fields.length} form fields)`);
  if (!DRY_RUN) await client.createOrReplace(next);
}

console.log(DRY_RUN ? "Dry run: nothing written." : "Done.");
