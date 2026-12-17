import type { FormSection } from "../types";
import { keyed } from "./helpers";

const STORE_VISIT = "Store Visit";

/** Bakeries by state, as listed on the guest feedback survey. */
const locations: [string, string[]][] = [
  ["Arizona", ["Gilbert Baseline", "Glendale", "Mesa McDowell", "Mesa Signal Butte", "Queen Creek", "Yuma Palms", "Yuma Tuscany"]],
  ["Colorado", ["Colorado Springs Northgate", "Colorado Springs Powers", "Parker", "Thornton"]],
  ["Idaho", ["Ammon", "Meridian", "Twin Falls"]],
  ["Nevada", ["Craig Road", "Henderson"]],
  ["Texas", ["Alamo Ranch", "Stone Oak"]],
  [
    "Utah",
    [
      "Bountiful", "City Creek", "Draper", "Fort Union", "Heber", "Jordan Landing", "Kaysville", "Layton", "Lehi", "Logan", "Ogden",
      "Orem", "Pleasant Grove", "Provo Bulldog", "Provo Riverwoods", "Riverton", "Saratoga Springs", "South Jordan", "Spanish Fork",
      "St. George", "St. George- Mall Dr.", "West Valley",
    ],
  ],
];

const forStoreVisit = { field: "topic", values: [STORE_VISIT] };
const forReply = { field: "contact", values: ["Yes"] };

/**
 * The guest feedback survey as a form block. Questions about a bakery visit
 * appear only for "Store Visit", and contact details only when the guest asks
 * to be contacted.
 */
export const feedbackForm: FormSection = {
  _type: "formSection",
  anchorId: "feedback",
  background: "tan",
  formId: "feedback",
  formName: "Feedback",
  notifyEmails: ["feedback@kneaders.com"],
  headline: { lead: "Tell us", leadTone: "red", rest: "how we're doing." },
  body: "Compliments, questions and concerns all come to our guest relations team. Every message is read.",
  fields: keyed("field", [
    {
      name: "topic",
      label: "What's on your mind?",
      kind: "radio",
      options: ["Website", STORE_VISIT, "Online Ordering", "Kneaders App", "Loyalty Program"],
      required: true,
    },
    {
      name: "location",
      label: "Which location did you visit?",
      kind: "select",
      width: "full",
      placeholder: "Select a location",
      optionGroups: keyed("state", locations.map(([label, options]) => ({ label, options }))),
      showWhen: forStoreVisit,
    },
    {
      name: "recommend",
      label: "On a scale from 0-10, how likely are you to recommend Kneaders to a friend or colleague?",
      kind: "scale",
      min: 0,
      max: 10,
      lowLabel: "Not very likely",
      highLabel: "Extremely likely",
      showWhen: forStoreVisit,
    },
    {
      name: "regarding",
      label: "What is this regarding?",
      kind: "radio",
      options: ["Staff", "Service", "Food", "Other"],
      showWhen: forStoreVisit,
    },
    {
      name: "type",
      label: "What would you like to share with us?",
      kind: "radio",
      options: ["Compliment", "Question", "Issue", "Other"],
    },
    { name: "details", label: "Please, tell us more...", kind: "textarea", width: "full", rows: 5, required: true },
    {
      name: "contact",
      label: "Would you like a member of our staff to reach out to you?",
      kind: "radio",
      options: ["Yes", "No"],
    },
    { name: "name", label: "Name", kind: "text", width: "half", required: true, showWhen: forReply },
    { name: "email", label: "Email", kind: "email", width: "half", placeholder: "you@example.com", required: true, showWhen: forReply },
    { name: "phone", label: "Phone", kind: "tel", width: "half", help: "Optional", showWhen: forReply },
  ]),
  submitLabel: "Send feedback",
  submitTone: "red",
  successMessage: "Thank you for your feedback!",
};
