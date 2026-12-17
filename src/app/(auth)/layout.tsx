import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 px-5 py-12">
      <Logo />
      <div className="rounded-2xl border border-mist bg-white p-6 sm:p-8">
        {children}
      </div>
    </main>
  );
}
