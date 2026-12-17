import { logOut } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";

type AppHeaderProps = { shopName: string; ownerName: string };

export function AppHeader({ shopName, ownerName }: AppHeaderProps) {
  return (
    <header className="border-b border-mist bg-white">
      <Container className="flex items-center justify-between gap-4 py-4">
        <div className="flex flex-col">
          <Logo />
          <span className="text-sm text-ink/70">
            {shopName} · {ownerName}
          </span>
        </div>
        <form action={logOut}>
          <Button type="submit" variant="secondary">
            Log out
          </Button>
        </form>
      </Container>
    </header>
  );
}
