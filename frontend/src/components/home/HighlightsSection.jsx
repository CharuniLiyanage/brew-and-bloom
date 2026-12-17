
import {
  Coffee,
  SlidersHorizontal,
  Tablet,
  Heart,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

const highlights = [
  {
    icon: Coffee,
    title: "Premium Coffee",
    description: "Expertly crafted, one cup at a time.",
  },
  {
    icon: SlidersHorizontal,
    title: "Your Coffee, Your Way",
    description: "Personalize every sip to your taste.",
  },
  {
    icon: Tablet,
    title: "Smart Table Ordering",
    description: "A seamless café experience.",
  },
  {
    icon: Heart,
    title: "Made with Love",
    description: "Creating moments worth savouring.",
  },
];

export default function HighlightsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="highlights"
      className="border-b border-border bg-cream py-12 md:py-16"
    >
      <div className="section-container">

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">

          {highlights.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 20 }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                  amount: 0.2,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.6,
                  delay: reduceMotion ? 0 : index * 0.12,
                }}
                className={`flex flex-col items-center px-5 text-center ${
                  index !== highlights.length - 1
                    ? "lg:border-r lg:border-border"
                    : ""
                }`}
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-soft-white text-coffee shadow-soft">
                  <Icon
                    size={25}
                    strokeWidth={1.5}
                  />
                </div>

                <h2 className="font-heading text-base font-semibold tracking-tight text-espresso md:text-lg">
                  {item.title}
                </h2>

                <p className="mt-2 text-xs font-normal leading-relaxed text-muted md:text-sm">
                  {item.description}
                </p>

              </motion.div>
            );
          })}

        </div>
      </div>
    </section>
  );
}
