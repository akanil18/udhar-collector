const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const monthName = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "2030-03-05" -> "5 Mar 2030". */
export function formatDate(isoDate: string): string {
  return shortDate.format(new Date(`${isoDate}T00:00:00Z`));
}

/** "2030-03" -> "Mar 2030". */
export function formatMonth(monthKey: string): string {
  return monthName.format(new Date(`${monthKey}-01T00:00:00Z`));
}
