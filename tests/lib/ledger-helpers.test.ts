import { describe, expect, it } from "vitest";
import { toCsv } from "@/lib/csv";
import { formatDate, formatMonth } from "@/lib/format-date";
import { reminderMessage, whatsappReminderLink } from "@/lib/whatsapp";

describe("formatDate", () => {
  it("writes a short Indian-style date", () => {
    expect(formatDate("2030-03-05")).toBe("5 Mar 2030");
    expect(formatMonth("2030-03")).toBe("Mar 2030");
  });
});

describe("toCsv", () => {
  it("quotes commas, quotes and new lines", () => {
    expect(
      toCsv([
        ["a", "b,c"],
        ['say "hi"', "x\ny"],
      ]),
    ).toBe('a,"b,c"\r\n"say ""hi""","x\ny"\r\n');
  });

  it("defuses cells that a spreadsheet would run as formulas", () => {
    expect(toCsv([["=SUM(A1)", "-5", "@x", "plain"]])).toBe(
      "'=SUM(A1),'-5,'@x,plain\r\n",
    );
  });
});

describe("WhatsApp reminder", () => {
  const reminder = {
    mobile: "9876543210",
    customerName: "Ramesh",
    shopName: "Kumar Store",
    duePaise: 450_000,
  };

  it("writes a polite message with the due amount", () => {
    expect(reminderMessage(reminder)).toBe(
      "Hello Ramesh, this is a friendly reminder from Kumar Store. Your pending amount is ₹4,500. Please pay when you can. Thank you!",
    );
  });

  it("links to the customer's WhatsApp with the message filled in", () => {
    const link = new URL(whatsappReminderLink(reminder));
    expect(link.origin + link.pathname).toBe("https://wa.me/919876543210");
    expect(link.searchParams.get("text")).toBe(reminderMessage(reminder));
  });
});
