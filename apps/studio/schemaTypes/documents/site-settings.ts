import { CogIcon } from "@sanity/icons/Cog";
import { defineArrayMember, defineField, defineType } from "sanity";
import { menuLinkFields, menuLinkPreview } from "../objects/menu-link";

const linkList = (name: string, title: string) =>
  defineField({ name, title, type: "array", of: [defineArrayMember({ type: "menuLink" })] });

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const timeField = (name: string) =>
  defineField({
    name,
    type: "string",
    description: "24-hour time, e.g. 06:00 or 20:30.",
    validation: (rule) => rule.required().regex(TIME, { name: "HH:MM" }),
  });

const hoursField = (description: string) =>
  defineField({
    name: "hours",
    title: "Opening hours",
    type: "array",
    description,
    of: [
      defineArrayMember({
        name: "openingHours",
        type: "object",
        fields: [
          defineField({
            name: "days",
            type: "array",
            of: [defineArrayMember({ type: "string" })],
            options: { list: DAYS, layout: "grid" },
            validation: (rule) => rule.required().min(1),
          }),
          timeField("opens"),
          timeField("closes"),
        ],
        preview: {
          select: { days: "days", opens: "opens", closes: "closes" },
          prepare: ({ days, opens, closes }) => ({
            title: (days as string[] | undefined)?.map((d) => d.slice(0, 3)).join(", ") || "No days",
            subtitle: `${opens ?? "?"} – ${closes ?? "?"}`,
          }),
        },
      }),
    ],
  });

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "header", title: "Header", default: true },
    { name: "footer", title: "Footer" },
    { name: "business", title: "Business info" },
  ],
  fieldsets: [
    {
      name: "topStrip",
      title: "Top strip — the green bar at the very top of every page",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "mainHeader",
      title: "Main header — the row with the logo",
      options: { collapsible: true, collapsed: false },
    },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "header" }),
    defineField({ name: "description", type: "text", rows: 2, group: "header" }),
    defineField({
      name: "announcements",
      title: "Announcement text",
      type: "array",
      group: "header",
      fieldset: "topStrip",
      description:
        "The short messages in the middle of the green strip. Phones and tablets show the first; wide screens show the first two.",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "topBarLinks",
      title: "Links & buttons (right side of the strip)",
      type: "array",
      group: "header",
      fieldset: "topStrip",
      description:
        "Shown left to right in this order; leave it empty to show none. Anything can go here — Online Shop, Contact, Order Now. Choose “Button” to make one stand out as a pill. On phones only the buttons stay in the strip; text links move into the menu. Keep it to two or three so they fit.",
      of: [defineArrayMember({ type: "headerLink" })],
    }),
    defineField({
      name: "navLinks",
      title: "Navigation (the page links in the middle)",
      type: "array",
      group: "header",
      fieldset: "mainHeader",
      description: "The main menu, e.g. Menu, Catering, Our Story, Blog & Recipes. Also listed first in the phone menu.",
      of: [
        defineArrayMember({
          name: "navLink",
          type: "object",
          fields: [
            ...menuLinkFields,
            defineField({ name: "key", type: "string", description: "Matches a page's “Highlighted nav item”." }),
          ],
          preview: menuLinkPreview,
        }),
      ],
    }),
    defineField({
      name: "headerLinks",
      title: "Links & buttons (right of the navigation)",
      type: "array",
      group: "header",
      fieldset: "mainHeader",
      description:
        "Shown left to right in this order; leave it empty to show none. Anything can go here — Rewards, Order Now, Online Shop. Choose “Button” for the main action. To swap two items between this row and the top strip, add each to the other list.",
      of: [defineArrayMember({ type: "headerLink" })],
    }),
    defineField({
      name: "socialLinks",
      title: "Social media icons (far right of the strip)",
      type: "array",
      group: "header",
      fieldset: "topStrip",
      description: "Each one appears as its logo at the right end of the green strip, after the links and buttons.",
      of: [
        defineArrayMember({
          name: "socialProfile",
          title: "Social profile",
          type: "object",
          fields: [
            defineField({
              name: "network",
              type: "string",
              options: {
                list: [
                  { title: "Instagram", value: "instagram" },
                  { title: "TikTok", value: "tiktok" },
                  { title: "Facebook", value: "facebook" },
                  { title: "YouTube", value: "youtube" },
                  { title: "Pinterest", value: "pinterest" },
                  { title: "X (Twitter)", value: "x" },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "Profile URL",
              type: "url",
              validation: (rule) => rule.required().uri({ scheme: ["http", "https"] }),
            }),
          ],
          preview: { select: { title: "network", subtitle: "url" } },
        }),
      ],
    }),
    defineField({
      name: "rewardsLink",
      title: "Rewards link (old)",
      type: "menuLink",
      group: "header",
      deprecated: { reason: "Replaced by “Links & buttons (right of the navigation)”. No longer shown on the site." },
      hidden: true,
    }),
    defineField({
      name: "orderCta",
      title: "Order button (old)",
      type: "menuLink",
      group: "header",
      deprecated: { reason: "Replaced by “Links & buttons (right of the navigation)”. No longer shown on the site." },
      hidden: true,
    }),
    defineField({
      name: "business",
      title: "Business info",
      type: "object",
      group: "business",
      description: "Published to search engines and AI assistants as schema.org structured data.",
      fields: [
        defineField({
          name: "url",
          title: "Site URL",
          type: "url",
          description: "Canonical origin, e.g. https://www.kneaders.com",
          validation: (rule) => rule.required(),
        }),
        defineField({ name: "logo", type: "media" }),
        defineField({ name: "email", type: "string", validation: (rule) => rule.email() }),
        defineField({ name: "phone", type: "string" }),
        defineField({ name: "priceRange", title: "Price range", type: "string", description: "e.g. $ or $$" }),
        defineField({ name: "cuisines", type: "array", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
        defineField({ name: "foundingYear", title: "Founding year", type: "number" }),
        defineField({
          name: "sameAs",
          title: "Social & directory profiles",
          type: "array",
          description: "Instagram, Facebook, Google Business Profile, Yelp…",
          of: [defineArrayMember({ type: "url" })],
        }),
        hoursField("Company-wide hours. A location can override these."),
        defineField({
          name: "locations",
          type: "array",
          of: [
            defineArrayMember({
              name: "businessLocation",
              type: "object",
              fields: [
                defineField({ name: "name", type: "string", description: "e.g. Kneaders — Orem", validation: (rule) => rule.required() }),
                defineField({ name: "street", type: "string", validation: (rule) => rule.required() }),
                defineField({ name: "city", type: "string", validation: (rule) => rule.required() }),
                defineField({ name: "region", title: "State", type: "string", validation: (rule) => rule.required() }),
                defineField({ name: "postalCode", title: "ZIP", type: "string", validation: (rule) => rule.required() }),
                defineField({ name: "country", type: "string", initialValue: "US" }),
                defineField({ name: "phone", type: "string" }),
                defineField({ name: "latitude", type: "number" }),
                defineField({ name: "longitude", type: "number" }),
                defineField({ name: "mapUrl", title: "Map link", type: "url" }),
                hoursField("Leave empty to use the company-wide hours."),
              ],
              preview: { select: { title: "name", subtitle: "city" } },
            }),
          ],
        }),
      ],
    }),

    defineField({
      name: "footer",
      type: "object",
      group: "footer",
      fields: [
        defineField({ name: "tagline", type: "array", of: [defineArrayMember({ type: "string" })], description: "One line per entry." }),
        defineField({
          name: "showNewsletter",
          title: "Show newsletter signup",
          type: "boolean",
          description: "Turn off to hide the newsletter heading, text and email field in the footer on every page.",
          initialValue: true,
        }),
        defineField({ name: "newsletterHeading", type: "string", hidden: ({ parent }) => parent?.showNewsletter === false }),
        defineField({ name: "newsletterBody", type: "text", rows: 2, hidden: ({ parent }) => parent?.showNewsletter === false }),
        defineField({ name: "newsletterPlaceholder", type: "string", hidden: ({ parent }) => parent?.showNewsletter === false }),
        defineField({
          name: "columns",
          type: "array",
          of: [
            defineArrayMember({
              name: "footerColumn",
              type: "object",
              fields: [defineField({ name: "heading", type: "string" }), linkList("links", "Links")],
              preview: { select: { title: "heading" } },
            }),
          ],
        }),
        defineField({ name: "copyright", type: "string" }),
        linkList("legalLinks", "Legal / social links"),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
