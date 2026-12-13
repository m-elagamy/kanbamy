import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { glowVariant, particleVariants } from "@/lib/utils/motion-variants";

const FloatingParticles = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { amount: "some" });
  const shouldReduceMotion = useReducedMotion();
  const shouldAnimate = !shouldReduceMotion && isInView;

  const particleProps = (animateName: string, delay: number = 0) => ({
    variants: shouldReduceMotion ? undefined : particleVariants,
    animate: shouldAnimate ? animateName : undefined,
    initial: { opacity: 0, scale: 0.5, y: -10 },
    transition: { duration: 0.5, ease: "easeOut" as const, delay },
    "aria-hidden": true,
  });

  const glowProps = {
    className: "absolute inset-0",
    variants: shouldReduceMotion ? undefined : glowVariant,
    animate: shouldAnimate ? "animate" : undefined,
  };

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    >
      <motion.div
        className="absolute left-0 size-7 rounded-full bg-linear-to-t from-[#51FFC0]/30 via-[#5AD8BC]/30 to-[#74A9BD] shadow-lg dark:from-[#004483]/10 dark:via-[#056F6E]/10 dark:to-[#045943]/10"
        {...particleProps("float1")}
      >
        <motion.div {...glowProps}>
          <div className="absolute inset-0 rounded-full bg-linear-to-t from-[#51FFC0]/25 via-[#5AD8BC]/25 to-[#74A9BD]/25 blur-md" />
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute -right-2 -bottom-2 size-7 rounded-full bg-linear-to-t from-[#EEBF2E]/30 via-[#EEA336]/30 to-[#EF7266] shadow-lg dark:from-[#6A0000]/10 dark:via-[#AA2A07]/10 dark:to-[#9A6B12]/10"
        {...particleProps("float2", 0.2)}
      >
        <motion.div {...glowProps}>
          <div className="absolute inset-0 rounded-full bg-linear-to-t from-[#EEBF2E]/25 via-[#EEA336]/25 to-[#EF7266]/25 blur-md" />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default FloatingParticles;
