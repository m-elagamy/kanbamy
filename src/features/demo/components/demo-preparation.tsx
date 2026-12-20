import DemoPreparationStatus from "@/features/demo/components/demo-preparation-status";

export default function DemoPreparation({
  activeStep = 0,
}: {
  activeStep?: number;
}) {
  return (
    <div className="bg-background relative flex h-dvh w-full items-center justify-center overflow-hidden px-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(128,128,128,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,0.08)_1px,transparent_1px)] mask-[radial-gradient(ellipse_60%_55%_at_50%_50%,#000_20%,transparent_100%)] bg-size-[3.5rem_3.5rem]"
      />
      <div
        aria-hidden="true"
        className="bg-primary/15 pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[96px]"
      />

      <DemoPreparationStatus activeStep={activeStep} />
    </div>
  );
}
