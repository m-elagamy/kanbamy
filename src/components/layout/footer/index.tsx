import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { links } from "./data";
import KanbanLogo from "../header/kanban-logo";
import { LegalLinks } from "./legal-links";
import { ThemeSwitcher } from "./theme-switcher";

const currentYear = new Date().getFullYear();

const productLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#faq", label: "FAQ" },
  { href: "/demo/enter", label: "Live Demo", isRoute: true },
] as const;

const Footer = () => {
  return (
    <footer className="border-border bg-card/50 border-t" role="contentinfo">
      <div className="container max-w-6xl py-6 sm:py-8">
        {/* Top Grid: Brand on the left, Navigation & Legal on the right */}
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          {/* Brand Section */}
          <div className="flex flex-col gap-3">
            <KanbanLogo size="pill" glow="none" />
            <p className="text-muted-foreground max-w-sm text-xs leading-relaxed sm:text-sm">
              Turn plans into progress with a simple workspace for organizing
              tasks and keeping work moving.
            </p>
            <div className="flex items-center gap-1.5 pt-0.5">
              {links.map((link, index) => {
                const Icon = link.icon;
                return (
                  <Button
                    className="text-muted-foreground hover:text-primary hover:bg-primary/10 h-8 w-8 rounded-full transition-all duration-200"
                    variant="ghost"
                    size="icon"
                    asChild
                    key={index}
                  >
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="sr-only">{link.label}</span>
                    </a>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Right Columns */}
          <div className="grid grid-cols-2 gap-10 sm:gap-16">
            <div className="flex flex-col gap-3">
              <h3 className="text-foreground text-xs font-semibold tracking-wider uppercase">
                Product
              </h3>
              <nav aria-label="Product" className="flex flex-col gap-2.5">
                {productLinks.map((item) =>
                  "isRoute" in item && item.isRoute ? (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="text-muted-foreground hover:text-foreground text-xs transition-colors sm:text-sm"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      key={item.href}
                      href={item.href}
                      className="text-muted-foreground hover:text-foreground text-xs transition-colors sm:text-sm"
                    >
                      {item.label}
                    </a>
                  ),
                )}
              </nav>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-foreground text-xs font-semibold tracking-wider uppercase">
                Legal
              </h3>
              <LegalLinks />
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-border/50 mt-8 flex flex-col items-center justify-between gap-3 border-t pt-5 md:flex-row">
          <p className="text-muted-foreground text-xs sm:text-sm">
            © {currentYear} Kanbamy. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Suspense fallback={null}>
              <ThemeSwitcher />
            </Suspense>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
