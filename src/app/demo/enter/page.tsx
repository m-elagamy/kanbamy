import DemoPreparation from "@/features/demo/components/demo-preparation";
import DemoEntryController from "@/features/demo/components/demo-entry-controller";

export default function DemoEntryPage() {
  return (
    <DemoEntryController>
      <DemoPreparation />
    </DemoEntryController>
  );
}
