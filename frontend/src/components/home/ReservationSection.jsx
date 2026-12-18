
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Coffee,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const RESERVATION_IMAGE =
  `${import.meta.env.BASE_URL}images/reservation-bg.jpg`;

export default function ReservationSection() {
  const reduceMotion = useReducedMotion();

  const reveal = (delay = 0) => ({
    initial: reduceMotion
      ? false
      : { opacity: 0, y: 25 },
    whileInView: {
      opacity: 1,
      y: 0,
    },
    viewport: {
      once: true,
      amount: 0.2,
    },
    transition: {
      duration: reduceMotion ? 0 : 0.8,
      delay: reduceMotion ? 0 : delay,
      ease: "easeOut",
    },
  });

  return (
    <section
      id="reservation"
      className="relative isolate flex min-h-[600px] items-center overflow-hidden bg-espresso text-soft-white"
    >

      {/* Background image */}

      <img
        src={RESERVATION_IMAGE}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-30 h-full w-full object-cover object-center"
      />

      {/* Dark overlays */}

      <div className="absolute inset-0 -z-20 bg-espresso/70" />

      <div className="absolute inset-0 -z-10 bg-linear-to-t from-espresso/80 via-transparent to-espresso/30" />

      {/* Main content */}

      <div className="section-container py-24 text-center md:py-32">

        <div className="mx-auto max-w-4xl">

          {/* Coffee icon */}

          <motion.div
            {...reveal(0)}
            className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-full border border-caramel/40 bg-white/10 text-caramel backdrop-blur-md"
          >
            <Coffee size={30} strokeWidth={1.5} />
          </motion.div>

          {/* Section label */}

          <motion.div
            {...reveal(0.1)}
            className="mb-6 flex items-center justify-center gap-3"
          >

            <span className="h-px w-8 bg-caramel sm:w-12" />

            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-caramel sm:text-xs">
              Make Time for What Matters
            </span>

            <span className="h-px w-8 bg-caramel sm:w-12" />

          </motion.div>

          {/* Heading */}

          <motion.h2
            {...reveal(0.2)}
            className="font-heading text-3xl font-bold leading-[1.2] tracking-tight sm:text-5xl lg:text-6xl"
          >

            Good coffee.
            <br />

            Great company.
            <br />

            <span className="text-caramel">
              Beautiful moments.
            </span>

          </motion.h2>

          {/* Description */}

          <motion.p
            {...reveal(0.3)}
            className="mx-auto mt-7 max-w-xl text-sm leading-[1.9] text-soft-white/80 md:text-base"
          >

            A quiet morning, a friendly catch-up,
            or a special celebration. Your perfect
            spot is waiting at Brew & Bloom.

          </motion.p>

          {/* Opening hours */}

          <motion.div
            {...reveal(0.4)}
            className="mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-8"
          >
            <div className="flex items-center gap-2">
              <Clock
                size={19}
                className="text-caramel"
              />

              <span className="text-xs font-medium text-soft-white/90 sm:text-sm">
                {"08:00 AM \u2013 10:00 PM"}
              </span>
            </div>

            <span
              aria-hidden="true"
              className="hidden h-5 w-px bg-white/25 sm:block"
            />

            <div className="flex items-center gap-2">
              <CalendarDays
                size={19}
                className="text-caramel"
              />

              <span className="text-xs font-medium text-soft-white/90 sm:text-sm">
                Open Daily
              </span>
            </div>
          </motion.div>

          {/* Reservation button */}

          <motion.div
            {...reveal(0.5)}
            className="mt-10"
          >

            <Link
              to="/reservations"
              className="btn-caramel group px-9 py-4"
            >

              Reserve Your Moment

              <ArrowRight
                size={19}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />

            </Link>

            <p className="mt-5 text-xs text-soft-white/60">

              A little happiness awaits you.

            </p>

          </motion.div>

        </div>

      </div>

    </section>
  );
}
