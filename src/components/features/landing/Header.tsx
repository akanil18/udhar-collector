import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";

export function Header() {
  return (
    <header>
      <Container className="flex items-center justify-between py-5">
        <Logo />
        <nav className="flex items-center gap-4">
          <Link href="/login" className="font-semibold hover:underline">
            Log in
          </Link>
          <ButtonLink href="/signup" className="hidden sm:inline-flex">
            Start your ledger
          </ButtonLink>
        </nav>
      </Container>
    </header>
  );
}
