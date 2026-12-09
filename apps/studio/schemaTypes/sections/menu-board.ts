import { ThListIcon } from "@sanity/icons/ThList";
import { defineArrayMember, defineField, defineType } from "sanity";

export const menuBoard = defineType({
  name: "menuBoard",
  title: "Menu categories",
  type: "object",
  icon: ThListIcon,
  description:
    "Sticky category bar + one color-coded band per category with expandable item details. Items (and their order) come from each category.",
  fields: [
    defineField({
      name: "categories",
      type: "array",
      description: "Drag to reorder.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "menuCategory" }] })],
      validation: (r) => r.required().min(1).unique(),
    }),
    defineField({
      name: "orderCta",
      title: "Order button (in item details)",
      type: "cta",
      description:
        "The button at the bottom of every item's details window, e.g. “Order Now” → your ordering site. An item with its own order link keeps this label but goes to its own link.",
      validation: (rule) => rule.required().warning("Without this, items that have no order link of their own show no order button."),
    }),
  ],
  preview: {
    select: { count: "categories.length", first: "categories.0.title" },
    prepare: ({ count, first }) => ({
      title: count ? `${count} categories` : "No categories yet",
      subtitle: first ? `Menu categories · starts with ${first}` : "Menu categories",
    }),
  },
});
