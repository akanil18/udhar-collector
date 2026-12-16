import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { LedgerCard, type LedgerEntry } from "./LedgerCard";

const sampleEntries: LedgerEntry[] = [
  { date: "12 Dec", items: "Rice, oil", amountPaise: 82000 },
  { date: "08 Dec", items: "Dal, tea", amountPaise: 43000 },
  { date: "01 Dec", items: "Sugar, atta", amountPaise: 120000 },
];

export function Hero() {
  return (
    <section>
      <Container className="grid items-center gap-12 py-12 lg:grid-cols-2 lg:py-20">
        <div className="max-w-xl">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Know who owes you, to the rupee.
          </h1>
          <p className="mt-5 text-xl text-ink/80">
            Keep every customer&rsquo;s bills and dues in one place.
          </p>
          <ButtonLink href="/signup" className="mt-8">
            Start your ledger
          </ButtonLink>
        </div>
        <LedgerCard customerName="Ramesh Kumar" entries={sampleEntries} />
      </Container>
    </section>
  );
}
