import Link from "next/link";
import { logOut } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";

type AppHeaderProps = { shopName: string; ownerName: string };

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/customers", label: "Customers" },
  { href: "/settings/columns", label: "Columns" },
];

export function AppHeader({ shopName, ownerName }: AppHeaderProps) {
  return (
    <header className="border-b border-mist bg-white print:hidden">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
        <div className="flex flex-col">
          <Logo />
          <span className="text-sm text-ink/70">
            {shopName} · {ownerName}
          </span>
        </div>
        <nav
          aria-label="Main"
          className="flex items-center gap-5 font-semibold"
        >
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
        <form action={logOut}>
          <Button type="submit" variant="secondary">
            Log out
          </Button>
        </form>
      </Container>
    </header>
  );
}
