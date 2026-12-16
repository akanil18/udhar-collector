import { Container } from "@/components/ui/Container";

const benefits = [
  "Every bill in one list, newest first.",
  "Total due is always correct.",
  "See your real profit, not a guess.",
];

export function Benefits() {
  return (
    <section className="py-16">
      <Container>
        <h2 className="text-3xl font-extrabold tracking-tight">What you get</h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {benefits.map((benefit) => (
            <li
              key={benefit}
              className="border-l-4 border-mist pl-5 text-xl font-semibold"
            >
              {benefit}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
