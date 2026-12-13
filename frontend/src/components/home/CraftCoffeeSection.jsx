
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Coffee,
  Milk,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const CRAFT_IMAGE =
  `${import.meta.env.BASE_URL}images/craft-coffee.jpg`;

const features = [
  {
    icon: Coffee,
    title: "Choose Your Coffee Base",
    description: "Start with your favourite coffee.",
  },
  {
    icon: Milk,
    title: "Pick Your Favourite Milk",
    description: "Make it creamy, just the way you like.",
  },
  {
    icon: SlidersHorizontal,
    title: "Adjust Sweetness & Strength",
    description: "Find your perfect balance.",
  },
  {
    icon: Sparkles,
    title: "Add Delicious Toppings",
    description: "Finish with a little extra happiness.",
  },
];

export default function CraftCoffeeSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="craft-coffee"
      className="relative isolate overflow-hidden bg-espresso text-soft-white section-spacing"
    >
      {/* Decorative background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 -z-10 h-[500px] w-[500px] rounded-full bg-coffee/25 blur-[120px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-40 -z-10 h-[500px] w-[500px] rounded-full bg-caramel/10 blur-[120px]"
      />

      <div className="section-container">

        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">

          {/* Left content */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, x: -35 }
            }
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: reduceMotion ? 0 : 0.8,
              ease: "easeOut",
            }}
          >

            {/* Section label */}

            <div className="mb-5 flex items-center gap-3">

              <span className="h-px w-10 bg-caramel" />

              <span className="text-xs font-medium uppercase tracking-[0.2em] text-caramel">
                Your Coffee, Your Rules
              </span>

            </div>

            {/* Heading */}

            <h2 className="font-heading text-4xl font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
              Craft your
              <br />
              perfect{" "}
              <span className="text-caramel">
                cup.
              </span>
            </h2>

            <p className="mt-6 max-w-lg text-sm leading-[1.9] text-soft-white/70 md:text-base">
              From the first espresso shot to the final
              topping, make every sip uniquely yours.
              Visit our cafe and use your smart table to create a coffee that matches your taste,
              your mood, and your moment.
            </p>

            {/* Customization features */}

            <div className="mt-8 grid gap-5 sm:grid-cols-2">

              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, y: 20 }
                    }
                    whileInView={{
                      opacity: 1,
                      y: 0,
                    }}
                    viewport={{ once: true }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.5,
                      delay: reduceMotion ? 0 : index * 0.12,
                    }}
                    className="flex items-start gap-3"
                  >

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-caramel/20 bg-caramel/10 text-caramel">

                      <Icon
                        size={21}
                        strokeWidth={1.7}
                      />

                    </div>

                    <div>

                      <h3 className="text-xs font-semibold leading-relaxed text-soft-white sm:text-sm">
                        {feature.title}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-soft-white/55">
                        {feature.description}
                      </p>

                    </div>

                  </motion.div>
                );
              })}

            </div>

            {/* Action button */}

            <Link
              to="/menu"
              className="btn-caramel group mt-10"
            >
              Explore Our Menu

              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />

            </Link>

          </motion.div>

          {/* Right image */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, x: 35 }
            }
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: reduceMotion ? 0 : 0.8,
              ease: "easeOut",
            }}
            className="relative pb-5 pr-4 sm:pb-8 sm:pr-8"
          >

            {/* Decorative border */}

            <div
              aria-hidden="true"
              className="absolute bottom-0 left-5 right-0 top-5 rounded-[2rem] border border-caramel/40"
            />

            {/* Main image */}

            <div className="group relative overflow-hidden rounded-[2rem] bg-coffee shadow-premium">

              <img
                src={CRAFT_IMAGE}
                alt="Coffee surrounded by ingredients for creating a personalized drink"
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-espresso/40 to-transparent" />

            </div>

            {/* Floating card */}

            <motion.div
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 20 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.6,
                delay: reduceMotion ? 0 : 0.4,
              }}
              className="absolute bottom-0 right-0 flex items-center gap-3 rounded-2xl border border-white/20 bg-espresso/85 px-5 py-4 shadow-premium backdrop-blur-xl sm:px-7 sm:py-5"
            >

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-caramel text-espresso">

                <Sparkles size={22} />

              </div>

              <div>

                <p className="text-sm font-semibold text-soft-white">
                  Made just for you
                </p>

                <p className="mt-1 text-xs text-soft-white/60">
                  Your taste. Your creation.
                </p>

              </div>

            </motion.div>

          </motion.div>

        </div>

      </div>
    </section>
  );
}
