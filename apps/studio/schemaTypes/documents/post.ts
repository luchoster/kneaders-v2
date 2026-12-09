import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { ImageIcon } from "@sanity/icons/Image";
import { OlistIcon } from "@sanity/icons/Olist";
import { PlayIcon } from "@sanity/icons/Play";
import { UlistIcon } from "@sanity/icons/Ulist";
import { defineArrayMember, defineField, defineType } from "sanity";
import { journalTags } from "@kneaders/content";

export const post = defineType({
  name: "post",
  title: "Blog post / recipe",
  type: "document",
  icon: DocumentTextIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({
      name: "tag",
      type: "string",
      description: "What kind of post this is. Readers can filter the blog by it, and it sets the label color.",
      options: { list: journalTags, layout: "radio", direction: "horizontal" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "publishedAt", title: "Published", type: "date", validation: (r) => r.required() }),
    defineField({ name: "readTime", title: "Read time", type: "string", description: "e.g. “5 min”" }),
    defineField({ name: "author", type: "string" }),
    defineField({ name: "authorRole", title: "Author role", type: "string", initialValue: "Contributor" }),
    defineField({ name: "excerpt", type: "text", rows: 2, validation: (r) => r.max(200) }),
    defineField({ name: "image", title: "Cover image", type: "media" }),
    defineField({
      name: "body",
      title: "Article",
      type: "array",
      description:
        "Write the article top to bottom. Use the + menu to drop in a photo, a video, an ingredient list or numbered steps between paragraphs.",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Lede (larger intro paragraph)", value: "lede" },
            { title: "Heading", value: "h2" },
            { title: "Small heading", value: "h3" },
            { title: "Pull quote", value: "blockquote" },
          ],
          lists: [
            { title: "Bullets", value: "bullet" },
            { title: "Numbered", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
            ],
            annotations: [
              defineArrayMember({
                name: "link",
                type: "object",
                title: "Link",
                fields: [
                  defineField({ name: "href", title: "URL", type: "string", validation: (r) => r.required() }),
                  defineField({ name: "newTab", title: "Open in a new tab", type: "boolean", initialValue: false }),
                ],
              }),
            ],
          },
        }),
        defineArrayMember({
          name: "articleImage",
          title: "Photo",
          type: "object",
          icon: ImageIcon,
          fields: [
            defineField({ name: "image", type: "media", validation: (r) => r.required() }),
            defineField({ name: "caption", type: "string", description: "Optional line under the photo." }),
          ],
          preview: {
            select: { media: "image.image", alt: "image.alt", caption: "caption" },
            prepare: ({ media, alt, caption }) => ({ title: caption || alt || "Photo", subtitle: "Photo", media }),
          },
        }),
        defineArrayMember({
          name: "ingredientList",
          title: "Ingredients",
          type: "object",
          icon: UlistIcon,
          description: "A recipe's ingredient list. Put it right before the steps and the two are laid out together as a recipe.",
          fields: [
            defineField({
              name: "title",
              type: "string",
              initialValue: "Ingredients",
              description: "e.g. “Ingredients”, or “For the frosting” when a recipe has several parts.",
            }),
            defineField({
              name: "items",
              title: "Ingredients",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              description: "One ingredient per line, with its amount.",
              validation: (r) => r.required().min(1),
            }),
          ],
          preview: {
            select: { title: "title", items: "items" },
            prepare: ({ title, items }) => ({ title: title || "Ingredients", subtitle: `${items?.length ?? 0} ingredients` }),
          },
        }),
        defineArrayMember({
          name: "stepList",
          title: "Steps",
          type: "object",
          icon: OlistIcon,
          description: "Numbered recipe or how-to steps.",
          fields: [
            defineField({ name: "title", type: "string", initialValue: "Directions" }),
            defineField({
              name: "steps",
              type: "array",
              of: [defineArrayMember({ type: "text", rows: 3 })],
              description: "One step per entry; they are numbered for you.",
              validation: (r) => r.required().min(1),
            }),
          ],
          preview: {
            select: { title: "title", steps: "steps" },
            prepare: ({ title, steps }) => ({ title: title || "Directions", subtitle: `${steps?.length ?? 0} steps` }),
          },
        }),
        defineArrayMember({
          name: "videoEmbed",
          title: "Video",
          type: "object",
          icon: PlayIcon,
          fields: [
            defineField({
              name: "url",
              title: "YouTube link",
              type: "url",
              validation: (r) => r.required().uri({ scheme: ["https"] }),
            }),
            defineField({
              name: "title",
              type: "string",
              description: "What the video shows. Read out by screen readers.",
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: "title", subtitle: "url" } },
        }),
      ],
    }),
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "tag", media: "image.image" } },
});
