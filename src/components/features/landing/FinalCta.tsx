import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/ButtonLink";

export function FinalCta() {
  return (
    <section className="bg-ink py-16 text-paper">
      <Container className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-3xl font-extrabold tracking-tight">
          Open your ledger.
        </h2>
        <ButtonLink href="/signup" variant="inverse">
          Start your ledger
        </ButtonLink>
      </Container>
    </section>
  );
}
