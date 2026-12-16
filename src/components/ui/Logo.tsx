import Link from "next/link";
import { APP_NAME } from "@/lib/app-name";

export function Logo() {
  return (
    <Link
      href="/"
      className="text-xl font-extrabold tracking-tight whitespace-nowrap"
    >
      {APP_NAME}
    </Link>
  );
}
