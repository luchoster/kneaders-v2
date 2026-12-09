import { LinkIcon } from "@sanity/icons/Link";
import { defineField, defineType } from "sanity";
import { menuLinkFields } from "./menu-link";

/**
 * A link in the site header (the green top strip, or beside the navigation).
 * It is a menu link plus the editor's choice of how it looks, so nothing in the
 * header is a fixed "Order" or "Rewards" slot: add, remove, restyle and reorder.
 */
export const headerLink = defineType({
  name: "headerLink",
  title: "Header link",
  type: "object",
  icon: LinkIcon,
  fields: [
    ...menuLinkFields,
    defineField({
      name: "style",
      title: "Show as",
      type: "string",
      initialValue: "link",
      description: "A button stands out as a filled pill. Use it for the one or two actions that matter most.",
      options: {
        list: [
          { title: "Text link", value: "link" },
          { title: "Button", value: "button" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({
      name: "buttonColor",
      title: "Button color",
      type: "string",
      initialValue: "green",
      description:
        "Give two buttons that sit side by side different colors so one leads. On the green top strip, “Green” and “Light” both show as the cream pill.",
      hidden: ({ parent }) => (parent as { style?: string } | undefined)?.style !== "button",
      options: {
        list: [
          { title: "Green (main action)", value: "green" },
          { title: "Dark", value: "dark" },
          { title: "Light (outline)", value: "light" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({
      name: "icon",
      title: "Icon before the label",
      type: "string",
      description: "Works on text links and buttons alike.",
      initialValue: "none",
      options: {
        list: [
          { title: "No icon", value: "none" },
          { title: "Shopping bag", value: "bag" },
          { title: "Fork & knife", value: "utensils" },
          { title: "Gift", value: "gift" },
          { title: "Star", value: "star" },
          { title: "Heart", value: "heart" },
          { title: "Map pin", value: "pin" },
          { title: "Envelope", value: "mail" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "externalArrow",
      title: "Show the “leaves this site” arrow",
      type: "boolean",
      initialValue: false,
      description: "Adds a small ↗ after the label, to signal a separate website such as the online shop.",
    }),
  ],
  preview: {
    select: { title: "label", style: "style", color: "buttonColor", linkType: "linkType", page: "page.title", url: "url", href: "href" },
    prepare: ({ title, style, color, linkType, page, url, href }: Record<string, string | undefined>) => ({
      title,
      subtitle: `${style === "button" ? `Button (${color ?? "green"})` : "Text link"} → ${(linkType === "external" ? url : (page ?? href)) ?? "no link yet"}`,
    }),
  },
});
