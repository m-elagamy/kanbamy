import Hero from "./hero";
import Features from "./features";
import HowItWorks from "./how-it-works";
import FAQ from "./faq";
import Cta from "./cta";
import { ClientCtaSectionActions } from "./client-auth-cta";

export default function Landing() {
  return (
    <div className="container max-w-6xl">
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
