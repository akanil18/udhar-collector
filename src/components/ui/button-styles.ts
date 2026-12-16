export type ButtonVariant = "primary" | "secondary";

const base =
  "inline-flex min-h-12 items-center justify-center rounded-lg px-6 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border-2 border-ink/20 text-ink hover:bg-mist-soft",
};

export function buttonClasses(variant: ButtonVariant): string {
  return `${base} ${variants[variant]}`;
}
