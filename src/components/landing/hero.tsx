import { Badge } from "@/components/ui/badge";
import FloatingParticlesWrapper from "./floating-particles-wrapper";
import DashboardPreview from "./dashboard-preview";
import { Tilt } from "@/components/ui/tilt";
import { ClientHeroCtaActions } from "./client-auth-cta";

export default function Hero() {
  return (
    <div
      id="hero"
      className="my-10 grid min-h-96 min-w-0 grid-cols-[minmax(0,1fr)] text-center sm:my-16 md:mt-24"
    >
      <div className="mb-5 flex items-center justify-center">
        <Badge
          variant="outline"
          animate={false}
          className="border-border/70 bg-background/60 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-xs"
          icon={
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
          }
        >
          Personal Kanban
        </Badge>
      </div>
      <div className="relative">
        <div className="hidden sm:block">
          <FloatingParticlesWrapper />
        </div>
        <h1 className="mx-auto mb-5 max-w-4xl text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
          <span className="text-foreground">Turn plans </span>
          <span className="to-primary bg-linear-to-r from-[#d87943] via-amber-500 bg-clip-text text-transparent">
            into progress.
          </span>
        </h1>
        <p className="text-muted-foreground mx-auto mb-8 max-w-3xl text-base leading-relaxed md:text-lg">
          Organize personal work, prioritize tasks, and move projects forward
          from start to done.
        </p>
      </div>
      <div className="flex flex-col items-center gap-2">
        <ClientHeroCtaActions />
      </div>
      <div className="mt-12 md:mt-14">
        <Tilt rotationFactor={2} isRevese>
          <DashboardPreview />
        </Tilt>
      </div>
    </div>
  );
}
