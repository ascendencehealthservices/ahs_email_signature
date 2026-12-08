/** Installation steps shown in "How to Add Your Signature to Outlook". */
export interface InstructionSet {
  id: string;
  title: string;
  steps: string[];
}

export const OUTLOOK_INSTRUCTIONS: readonly InstructionSet[] = [
  {
    id: "new-outlook-windows",
    title: "New Outlook for Windows",
    steps: [
      "Complete the employee information form.",
      "Click Copy Email Signature.",
      "Open Outlook.",
      "Open Settings.",
      "Navigate to Accounts and Signatures.",
      "Create a new signature named Ascendence.",
      "Paste the copied signature into the signature editor.",
      "Set it as the default signature for new messages and replies as appropriate.",
      "Save your changes.",
    ],
  },
  {
    id: "classic-outlook-windows",
    title: "Classic Outlook for Windows",
    steps: [
      "Complete the employee information form.",
      "Click Copy Email Signature.",
      "Open Outlook.",
      "Navigate to File, Options, and Mail.",
      "Select Signatures.",
      "Create a new signature named Ascendence.",
      "Paste the copied signature into the signature editor.",
      "Configure the default signature settings.",
      "Save your changes.",
    ],
  },
  {
    id: "outlook-web",
    title: "Outlook on the Web",
    steps: [
      "Complete the employee information form.",
      "Click Copy Email Signature.",
      "Open Outlook on the web.",
      "Open Settings and locate the signature settings.",
      "Create a new signature named Ascendence.",
      "Paste the copied signature into the signature editor.",
      "Configure the default signature settings.",
      "Save your changes.",
    ],
  },
];
