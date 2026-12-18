"use client";

import { Button } from "@/components/ui/Button";

export function PrintInvoiceButton() {
  return (
    <Button variant="secondary" size="md" onClick={() => window.print()}>
      Print / Save PDF
    </Button>
  );
}
