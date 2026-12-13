import Hero from "./hero";
import Features from "./features";
import HowItWorks from "./how-it-works";
import FAQ from "./faq";
import Cta from "./cta";
import { ClientCtaSectionActions } from "./client-auth-cta";
import SectionRail from "./section-rail";

export default function Landing() {
  return (
    <div className="container max-w-6xl">
      <SectionRail />
      <Hero />
      <HowItWorks />
      <Features />
      <FAQ />
      <Cta>
        <ClientCtaSectionActions />
      </Cta>
    </div>
  );
}
