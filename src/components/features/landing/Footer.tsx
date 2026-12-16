import { Container } from "@/components/ui/Container";
import { APP_NAME } from "@/lib/app-name";

export function Footer() {
  return (
    <footer className="py-8 text-sm text-ink/70">
      <Container>{APP_NAME}</Container>
    </footer>
  );
}
