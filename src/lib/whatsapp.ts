import { formatRupees } from "./format-rupees";

type Reminder = {
  mobile: string;
  customerName: string;
  shopName: string;
  duePaise: number;
};

export function reminderMessage({
  customerName,
  shopName,
  duePaise,
}: Omit<Reminder, "mobile">): string {
  return [
    `Hello ${customerName},`,
    `this is a friendly reminder from ${shopName}.`,
    `Your pending amount is ${formatRupees(duePaise)}.`,
    "Please pay when you can. Thank you!",
  ].join(" ");
}

/** Opens WhatsApp with the message ready; the owner still presses send. */
export function whatsappReminderLink(reminder: Reminder): string {
  const text = encodeURIComponent(reminderMessage(reminder));
  return `https://wa.me/91${reminder.mobile}?text=${text}`;
}
