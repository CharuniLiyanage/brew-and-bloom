
import { Link } from "react-router-dom";
import {
  ArrowRight,
  MapPin,
  Clock,
  Coffee,
  Heart,
  ArrowUpRight,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const VISIT_IMAGE =
  `${import.meta.env.BASE_URL}images/visit-us.jpeg`;

const details = [
  {
    icon: MapPin,
    title: "Find Us",
    description: "Ratnapura, Sri Lanka",
  },
  {
    icon: Clock,
    title: "Opening Hours",
    description: "Every day · 8 AM – 10 PM",
  },
  {
    icon: Coffee,
    title: "Our Space",
    description: "Cozy seating & smart table dining",
  },
];

export default function VisitUsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="visit-us"
      className="relative overflow-hidden bg-soft-white section-spacing"
    >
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

              <span className="section-eyebrow">
                Your Little Escape
              </span>

            </div>

            {/* Heading */}

            <h2 className="font-heading text-4xl font-bold leading-[1.2] tracking-tight text-espresso sm:text-5xl">

              Come for coffee.
              <br />

              Stay for the{" "}

              <span className="text-coffee">
                moments.
              </span>

            </h2>

            {/* Description */}

            <p className="section-description mt-6">

              Whether you're looking for a peaceful
              morning, a productive afternoon, or a
              cozy evening with friends, Brew & Bloom
              is your little escape from the everyday.

            </p>

            <p className="section-description mt-3">

              Your favourite corner of happiness
              is waiting for you.

            </p>

            {/* Café information */}

            <div className="mt-9 space-y-6">

              {details.map((detail, index) => {
                const Icon = detail.icon;

                return (
                  <motion.div
                    key={detail.title}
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

                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border/60 bg-cream text-coffee">

                      <Icon
                        size={24}
                        strokeWidth={1.7}
                      />

                    </div>

                    <div>

                      <h3 className="text-sm font-semibold text-espresso">

                        {detail.title}

                      </h3>

                      <p className="mt-1 text-sm leading-relaxed text-muted">

                        {detail.description}

                      </p>

                    </div>

                  </motion.div>
                );
              })}

            </div>

            {/* Action buttons */}

            <div className="mt-10 flex flex-wrap items-center gap-4">

              <Link
                to="/#customer-reviews"
                className="btn-primary group"
              >

                Read Guest Reviews

                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />

              </Link>

              <Link
                to="/reservations"
                className="btn-secondary group"
              >

                Reserve a Table

                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />

              </Link>

            </div>

            <p className="mt-6 text-xs leading-relaxed text-muted">

              Brew & Bloom is a fictional café concept
              created for demonstration purposes.

            </p>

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
            className="relative pb-8 pl-5 sm:pl-8"
          >

            {/* Decorative border */}

            <div
              aria-hidden="true"
              className="absolute bottom-2 left-0 right-5 top-5 rounded-[2rem] border-2 border-caramel/40"
            />

            {/* Café image */}

            <div className="group relative overflow-hidden rounded-[2rem] bg-coffee shadow-premium">

              <img
                src={VISIT_IMAGE}
                alt="Illustrative exterior of a welcoming boutique coffee shop"
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-espresso/40 to-transparent" />

              {/* Image label */}

              <div className="absolute right-5 top-5 flex items-center gap-2 rounded-full border border-white/30 bg-espresso/70 px-4 py-2 text-xs font-medium text-soft-white backdrop-blur-md">

                <Coffee
                  size={15}
                  className="text-caramel"
                />

                Our Happy Place

              </div>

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
              className="absolute bottom-0 left-0 flex max-w-full items-center gap-4 rounded-2xl border border-border bg-soft-white p-4 shadow-premium sm:p-6"
            >

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream text-coffee">

                <Heart
                  size={23}
                  strokeWidth={1.7}
                />

              </div>

              <div>

                <p className="text-sm font-semibold text-espresso">

                  A little happiness awaits.

                </p>

                <p className="mt-1 text-xs text-muted">

                  See you at Brew & Bloom.

                </p>

              </div>

            </motion.div>

          </motion.div>

        </div>

      </div>
    </section>
  );
}
