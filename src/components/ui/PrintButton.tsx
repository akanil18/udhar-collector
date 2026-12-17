"use client";

import { Button } from "./Button";

export function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <Button
      type="button"
      onClick={() => window.print()}
      className="print:hidden"
    >
      {label}
    </Button>
  );
}
