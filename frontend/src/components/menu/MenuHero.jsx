
import { ArrowDown, Coffee, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function MenuHero() {
  return (
    <section
      className="relative isolate flex min-h-[440px]
        items-center justify-center overflow-hidden
        bg-espresso py-20 md:min-h-[520px]"
    >
      <img
        src={`${import.meta.env.BASE_URL}images/coffee-hero.jpg`}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-20 h-full
          w-full object-cover"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />

      <div
        className="absolute inset-0 -z-10
          bg-gradient-to-b from-espresso/65
          via-espresso/80 to-espresso"
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="section-container text-center"
      >
        <div
          className="mx-auto mb-6 flex h-16 w-16
            items-center justify-center rounded-full
            border border-caramel/40 bg-white/5
            text-caramel backdrop-blur-sm"
        >
          <Coffee size={30} strokeWidth={1.5} />
        </div>

        <div
          className="mb-5 inline-flex items-center
            gap-2 rounded-full border border-white/15
            bg-white/5 px-4 py-2 text-[10px]
            font-medium uppercase tracking-[0.2em]
            text-caramel"
        >
          <Sparkles size={13} />
          Freshly Brewed. Lovingly Crafted.
        </div>

        <h1
          className="text-4xl font-semibold leading-tight
            tracking-tight text-soft-white
            sm:text-5xl md:text-7xl"
        >
          Discover Our
          <span className="block text-caramel sm:inline">
            {" "}Menu
          </span>
        </h1>

        <p
          className="mx-auto mt-6 max-w-2xl
            text-sm leading-8 text-cream/80
            md:text-base"
        >
          From your morning espresso to your sweetest
          little indulgence, discover something
          special in every sip and every bite.
        </p>

        <a
          href="#menu-items"
          className="mt-8 inline-flex items-center
            gap-3 rounded-full bg-caramel px-7 py-4
            text-sm font-semibold text-espresso
            transition hover:bg-soft-white"
        >
          Explore the Menu
          <ArrowDown size={17} />
        </a>
      </motion.div>
    </section>
  );
}
