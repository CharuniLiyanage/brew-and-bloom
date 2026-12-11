
import { Link } from "react-router-dom";
import { ArrowRight, Coffee } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const IMAGE_PATH = `${import.meta.env.BASE_URL}images/`;

const coffees = [
  {
    id: 1,
    name: "Caramel Latte",
    description: "Smooth espresso, creamy milk and sweet caramel.",
    image: `${IMAGE_PATH}caramel-latte.jpg`,
    price: 850,
    label: "Bestseller",
  },
  {
    id: 2,
    name: "Classic Cappuccino",
    description: "Rich espresso topped with silky milk foam.",
    image: `${IMAGE_PATH}cappuccino.jpg`,
    price: 750,
    label: "Classic",
  },
  {
    id: 3,
    name: "Iced Mocha",
    description: "A refreshing blend of coffee and chocolate.",
    image: `${IMAGE_PATH}iced-mocha.jpg`,
    price: 950,
    label: "Refreshing",
  },
  {
    id: 4,
    name: "Double Espresso",
    description: "Bold, intense and beautifully aromatic.",
    image: `${IMAGE_PATH}double-espresso.jpg`,
    price: 550,
    label: "Strong & Bold",
  },
];

export default function SignatureCoffeeSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="signature-coffees"
      className="section-spacing bg-cream"
    >
      <div className="section-container">

        {/* Section heading */}

        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, y: 25 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.7 }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <div className="mb-4 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-caramel" />

            <Coffee size={18} className="text-coffee" />

            <span className="section-eyebrow">
              Crafted to Perfection
            </span>

            <span className="h-px w-8 bg-caramel" />
          </div>

          <h2 className="section-title">
            Our Signature Coffees
          </h2>

          <p className="section-description mt-4">
            Discover your next favourite sip. Beautifully
            crafted coffee for every mood and every moment.
          </p>
        </motion.div>

        {/* Coffee product cards */}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {coffees.map((coffee, index) => (
            <motion.article
              key={coffee.id}
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 30 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: reduceMotion ? 0 : 0.6,
                delay: reduceMotion ? 0 : index * 0.12,
              }}
              className="premium-card group flex flex-col"
            >

              {/* Product image */}

              <div className="relative overflow-hidden bg-border">

                <img
                  src={coffee.image}
                  alt={coffee.name}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                <span className="absolute left-3 top-3 rounded-full bg-soft-white/95 px-3 py-1.5 text-[10px] font-medium text-coffee shadow-soft backdrop-blur-sm">
                  {coffee.label}
                </span>

              </div>

              {/* Product information */}

              <div className="flex flex-1 flex-col p-5">

                <h3 className="text-base font-semibold text-espresso">
                  {coffee.name}
                </h3>

                <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">
                  {coffee.description}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">

                  <span className="text-lg font-bold text-coffee">
                    Rs. {coffee.price.toLocaleString("en-LK")}
                  </span>

                  <Link
                    to="/menu"
                    aria-label={`Explore ${coffee.name} in the menu`}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-espresso text-soft-white transition-all duration-300 hover:scale-105 hover:bg-coffee"
                  >
                    <ArrowRight size={18} />
                  </Link>

                </div>

              </div>

            </motion.article>
          ))}

        </div>

        {/* Explore menu button */}

        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, y: 20 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.6 }}
          className="mt-12 flex justify-center"
        >
          <Link
            to="/menu"
            className="btn-secondary group"
          >
            Explore Full Menu

            <ArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </motion.div>

      </div>
    </section>
  );
}
