"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";

const LegalDocumentModal = dynamic(
  () =>
    import("@/features/auth/components/legal-document").then(
      (mod) => mod.LegalDocumentModal,
    ),
  {
    ssr: false,
    loading: () => null,
  },
);

export function LegalLinks() {
  const [activeTab, setActiveTab] = useState<"privacy" | "terms" | null>(null);

  return (
    <>
      <nav aria-label="Legal" className="flex flex-col items-start gap-2.5">
        <Button
          type="button"
          variant="link"
          className="text-muted-foreground hover:text-foreground h-auto p-0 text-xs font-normal sm:text-sm"
          onClick={() => setActiveTab("terms")}
        >
          Terms of Service
        </Button>
        <Button
          type="button"
          variant="link"
          className="text-muted-foreground hover:text-foreground h-auto p-0 text-xs font-normal sm:text-sm"
          onClick={() => setActiveTab("privacy")}
        >
          Privacy Policy
        </Button>
      </nav>

      {activeTab !== null && (
        <LegalDocumentModal
          isOpen
          setIsOpen={(open) => {
            if (!open) setActiveTab(null);
          }}
          defaultTab={activeTab}
        />
      )}
    </>
  );
}
