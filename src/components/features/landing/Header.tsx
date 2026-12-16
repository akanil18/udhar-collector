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
          <Link
            href="/login"
            className="font-semibold whitespace-nowrap hover:underline"
          >
            Log in
          </Link>
          <div className="hidden sm:block">
            <ButtonLink href="/signup">Start your ledger</ButtonLink>
          </div>
        </nav>
      </Container>
    </header>
  );
}
