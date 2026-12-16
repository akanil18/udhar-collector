function currency(fractionDigits: number): Intl.NumberFormat {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

const whole = currency(0);
const withPaise = currency(2);

export function formatRupees(paise: number): string {
  const formatter = paise % 100 === 0 ? whole : withPaise;
  return formatter.format(paise / 100);
}
