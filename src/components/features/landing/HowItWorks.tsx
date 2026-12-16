import { Container } from "@/components/ui/Container";

const steps = [
  {
    title: "Add a customer",
    text: "Just a name and a mobile number.",
  },
  {
    title: "Add their bills",
    text: "Pick what they bought. Repeat customers stay in one place.",
  },
  {
    title: "See what they owe",
    text: "The total due updates every time you add a bill or a payment.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-mist-soft py-16">
      <Container>
        <h2 className="text-3xl font-extrabold tracking-tight">How it works</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span
                aria-hidden="true"
                className="text-5xl font-extrabold text-brand"
              >
                {index + 1}
              </span>
              <h3 className="mt-2 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 max-w-xs text-ink/80">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
