import type { Metadata } from "next";
import DemoEntryController from "@/features/demo/components/demo-entry-controller";

export default function DemoEntryPage() {
  return <DemoEntryController />;
}

export const metadata: Metadata = {
  title: "Starting Demo",
  description: "Preparing your temporary Kanbamy demo workspace.",
};
