
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Tablet,
  SlidersHorizontal,
  Clock,
  BellRing,
  Receipt,
  Wifi,
  CheckCircle2,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const SMART_TABLE_IMAGE =
  `${import.meta.env.BASE_URL}images/smart-table.jpg`;

const features = [
  {
    icon: Tablet,
    title: "Browse & Order",
    description: "Explore our menu directly from your table.",
  },
  {
    icon: SlidersHorizontal,
    title: "Personalize Your Order",
    description: "Customize your favourite food and drinks.",
  },
  {
    icon: Clock,
    title: "Live Order Tracking",
    description: "Follow your order from preparation to serving.",
  },
  {
    icon: BellRing,
    title: "Request Assistance",
    description: "Call a waiter with a single touch.",
  },
  {
    icon: Receipt,
    title: "Request Your Bill",
    description: "Enjoy a convenient checkout experience.",
  },
];

export default function SmartTableSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="smart-table"
      className="relative overflow-hidden bg-cream section-spacing"
    >
      <div className="section-container">

        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">

          {/* Smart table image */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, x: -35 }
            }
            whileInView={{
              opacity: 1,
              x: 0,
            }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: reduceMotion ? 0 : 0.8,
              ease: "easeOut",
            }}
            className="relative pb-8 pr-5 sm:pr-8"
          >

            {/* Decorative border */}

            <div
              aria-hidden="true"
              className="absolute bottom-2 left-5 right-0 top-5 rounded-[2rem] border-2 border-coffee/20"
            />

            {/* Main image */}

            <div className="group relative overflow-hidden rounded-[2rem] bg-coffee shadow-premium">

              <img
                src={SMART_TABLE_IMAGE}
                alt="Interactive touchscreen ordering tablet on a coffee shop table"
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-espresso/30 to-transparent" />

              {/* Technology label */}

              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/30 bg-espresso/75 px-4 py-2 text-xs font-medium text-soft-white backdrop-blur-lg">

                <Wifi size={15} className="text-sage" />

                Smart Dining

              </div>

            </div>

            {/* Floating order preview */}

            <motion.div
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
                duration: reduceMotion ? 0 : 0.6,
                delay: reduceMotion ? 0 : 0.4,
              }}
              className="absolute bottom-0 right-0 w-[230px] rounded-2xl border border-border bg-soft-white p-5 shadow-premium sm:w-[260px]"
            >

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage/25 text-success">

                  <CheckCircle2 size={22} />

                </div>

                <div>

                  <p className="text-sm font-semibold text-espresso">
                    Order Confirmed
                  </p>

                  <p className="mt-1 text-[10px] text-muted">
                    Sample order preview
                  </p>

                </div>

              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-border">

                <motion.div
                  initial={{ width: reduceMotion ? "60%" : 0 }}
                  whileInView={{ width: "60%" }}
                  viewport={{ once: true }}
                  transition={{
                    duration: reduceMotion ? 0 : 1.2,
                    delay: reduceMotion ? 0 : 0.5,
                  }}
                  className="h-full rounded-full bg-sage"
                />

              </div>

              <div className="mt-2 flex justify-between text-[10px] text-muted">

                <span>Confirmed</span>

                <span>Preparing</span>

                <span>Ready</span>

              </div>

            </motion.div>

          </motion.div>

          {/* Right content */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, x: 35 }
            }
            whileInView={{
              opacity: 1,
              x: 0,
            }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: reduceMotion ? 0 : 0.8,
              ease: "easeOut",
            }}
          >

            {/* Section label */}

            <div className="mb-5 flex items-center gap-3">

              <span className="h-px w-10 bg-caramel" />

              <span className="section-eyebrow">
                The Future of Café Dining
              </span>

            </div>

            {/* Heading */}

            <h2 className="font-heading text-4xl font-bold leading-[1.2] tracking-tight text-espresso sm:text-5xl">

              Your table.
              <br />

              Your{" "}

              <span className="text-coffee">
                experience.
              </span>

            </h2>

            <p className="section-description mt-6">

              Discover a smarter way to enjoy your
              favourite coffee. Our interactive table
              ordering system is designed to put your
              entire café experience at your fingertips.

            </p>

            {/* Smart table features */}

            <div className="mt-8 space-y-5">

              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, y: 15 }
                    }
                    whileInView={{
                      opacity: 1,
                      y: 0,
                    }}
                    viewport={{ once: true }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.5,
                      delay: reduceMotion ? 0 : index * 0.1,
                    }}
                    className="flex items-center gap-4"
                  >

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-soft-white text-coffee shadow-soft">

                      <Icon
                        size={22}
                        strokeWidth={1.7}
                      />

                    </div>

                    <div>

                      <h3 className="text-sm font-semibold text-espresso">
                        {feature.title}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                        {feature.description}
                      </p>

                    </div>

                  </motion.div>
                );
              })}

            </div>

            {/* Reservation button */}

            <Link
              to="/reservations"
              className="btn-primary group mt-9"
            >

              Reserve Your Table

              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />

            </Link>

          </motion.div>

        </div>

      </div>
    </section>
  );
}
