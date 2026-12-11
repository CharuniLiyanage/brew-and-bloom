
import { Link } from "react-router-dom";

import {
  ArrowRight,
  Coffee,
  Leaf,
  Heart,
  Sparkles,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

const STORY_IMAGE =
  `${import.meta.env.BASE_URL}images/coffee-story.jpeg`;

const features = [
  {
    icon: Leaf,
    title: "Quality Ingredients",
    description: "Carefully selected for every cup.",
  },
  {
    icon: Heart,
    title: "Crafted with Passion",
    description: "Made with care and attention.",
  },
  {
    icon: Sparkles,
    title: "Memorable Moments",
    description: "A little happiness in every visit.",
  },
];

export default function StorySection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="our-story"
      className="relative overflow-hidden bg-soft-white section-spacing"
    >
      <div className="section-container">

        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">

          {/* Image section */}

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
              className="absolute bottom-2 left-5 right-0 top-5 rounded-[2rem] border-2 border-caramel/40"
            />

            {/* Coffee shop image */}

            <div className="relative overflow-hidden rounded-[2rem] bg-cream shadow-premium">

              <img
                src={STORY_IMAGE}
                alt="Warm and elegant Brew and Bloom coffee shop interior"
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 hover:scale-105"
              />

              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-espresso/25 to-transparent" />

            </div>

            {/* Floating card */}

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
              className="absolute bottom-0 right-0 flex items-center gap-4 rounded-2xl bg-coffee px-5 py-5 text-soft-white shadow-premium sm:px-7"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-caramel">
                <Coffee size={26} strokeWidth={1.6} />
              </div>

              <div>
                <p className="text-sm font-semibold sm:text-base">
                  Brewed with love
                </p>

                <p className="mt-1 text-xs text-soft-white/70">
                  Every single day
                </p>
              </div>
            </motion.div>

          </motion.div>

          {/* Story content */}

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
                Our Story
              </span>

            </div>

            {/* Heading */}

            <h2 className="font-heading text-3xl font-bold leading-[1.2] tracking-tight text-espresso sm:text-4xl lg:text-5xl">

              More than just a cup of{" "}

              <span className="text-coffee">
                coffee.
              </span>

            </h2>

            {/* Description */}

            <div className="mt-6 space-y-4">

              <p className="section-description">
                At Brew & Bloom, we believe that the
                best moments begin with a great cup
                of coffee.
              </p>

              <p className="section-description">
                From carefully selected coffee beans
                to our cozy atmosphere, every detail
                is crafted with passion. Whether you
                are starting your morning, catching
                up with friends, or taking a moment
                for yourself, there is always a
                place for you here.
              </p>

            </div>

            {/* Features */}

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
                      delay: reduceMotion ? 0 : index * 0.12,
                    }}
                    className="flex items-center gap-4"
                  >

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cream text-coffee">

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

            {/* Action button */}

            <Link
              to="/about"
              className="btn-primary group mt-9"
            >
              Discover Our Story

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
