import { HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Is Kanbamy really 100% free?",
    answer:
      "Yes. Kanbamy is completely free to use with unlimited boards, columns, and tasks — no paywalls, gated features, or artificial project limits.",
  },
  {
    question: "Is Kanbamy open source, and can I self-host it?",
    answer:
      "No. Kanbamy's repository is publicly viewable on GitHub, but it is not open-source software and is not licensed for self-hosting. You can use the hosted version for free.",
  },
  {
    question: "What is Kanbamy built for — and what is it not trying to be?",
    answer:
      "Kanbamy is built for personal momentum and focused daily work: clean boards, priorities, stale-task awareness, and quick search. It intentionally skips enterprise bloat like Gantt charts, heavy sprint ceremonies, or complex team permissions.",
  },
  {
    question: "Can I try Kanbamy without creating an account?",
    answer:
      "Yes. Launch the temporary Demo Workspace in one click to explore boards, columns, and task workflows without signing up.",
  },
  {
    question: "How does AI fit into Kanbamy?",
    answer:
      "Optional AI helpers let you polish task descriptions, sharpen board summaries, and get smart tag suggestions in one click — without getting in your way.",
  },
  // {
  //   question: "Can I use Kanbamy on mobile?",
  //   answer:
  //     "Yes. Kanbamy adapts to phones, tablets, and desktops, with accessible keyboard controls and direct task-moving actions alongside drag-and-drop.",
  // },
] as const;

export default function FAQ() {
  return (
    <section id="faq" className="scroll-mt-20 py-14 sm:py-16 md:py-24">
      <div
        aria-hidden="true"
        className="mx-auto mb-6 flex w-full items-center justify-center gap-2"
      >
        <span className="h-px flex-1 bg-linear-to-r from-transparent to-border/90" />
        <span className="bg-primary/80 size-1 rounded-full" />
        <span className="h-px flex-1 bg-linear-to-l from-transparent to-border/90" />
      </div>
      <div className="mb-6 flex items-center justify-center">
        <Badge
          variant="outline"
          animate={false}
          className="border-primary/20 bg-primary/5"
          icon={<HelpCircle className="h-3.5 w-3.5" />}
        >
          FAQ
        </Badge>
      </div>
      <div className="mb-8 flex flex-col items-center justify-center gap-4 text-center md:mb-16">
        <h2 className="text-gradient text-3xl font-bold tracking-tighter md:text-4xl lg:text-5xl">
          Frequently Asked Questions
        </h2>
        <p className="text-muted-foreground max-w-2xl text-base leading-relaxed md:text-lg">
          Everything you need to know about Kanbamy.
        </p>
      </div>
      <div className="mx-auto max-w-4xl">
        <Accordion type="single" collapsible className="w-full space-y-2">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={faq.question}
              value={`item-${index}`}
              className="border-border/50 bg-card/30 hover:bg-card/50 rounded-lg border px-4 transition-all duration-200 last:border-b"
            >
              <AccordionTrigger className="text-left text-sm font-medium hover:no-underline sm:text-base sm:font-semibold">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-sm leading-relaxed sm:text-[15px]">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
