
import { Link } from "react-router-dom";
import { ArrowRight, Utensils } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const IMAGE_PATH = `${import.meta.env.BASE_URL}images/`;

const categories = [
  {
    id: 1,
    name: "Hot Coffee",
    description: "Warmth in every sip",
    image: `${IMAGE_PATH}category-hot-coffee.jpg`,
    slug: "hot-coffee",
  },
  {
    id: 2,
    name: "Cold Beverages",
    description: "Refresh your moment",
    image: `${IMAGE_PATH}category-cold-beverages.jpg`,
    slug: "cold-beverages",
  },
  {
    id: 3,
    name: "Bakery & Snacks",
    description: "Freshly baked happiness",
    image: `${IMAGE_PATH}category-bakery.jpg`,
    slug: "bakery",
  },
  {
    id: 4,
    name: "Sweet Treats",
    description: "A little indulgence",
    image: `${IMAGE_PATH}category-desserts.jpg`,
    slug: "desserts",
  },
];

export default function MenuCategoriesSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="menu-categories"
      className="section-spacing bg-soft-white"
    >
      <div className="section-container">

        {/* Section heading */}

        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, y: 25 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
          }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >

          <div className="mb-4 flex items-center justify-center gap-3">

            <span className="h-px w-8 bg-caramel" />

            <Utensils
              size={18}
              className="shrink-0 text-coffee"
            />

            <span className="section-eyebrow">
              Something for Every Craving
            </span>

            <span className="h-px w-8 bg-caramel" />

          </div>

          <h2 className="section-title">
            Explore Our Menu
          </h2>

          <p className="section-description mt-4">
            From your morning brew to your favourite
            sweet treat, discover something delicious
            for every moment.
          </p>

        </motion.div>

        {/* Menu category cards */}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {categories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 30 }
              }
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                amount: 0.15,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.6,
                delay: reduceMotion ? 0 : index * 0.12,
              }}
            >

              <Link
                to={`/menu?category=${category.slug}`}
                className="group relative isolate block aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-coffee shadow-card transition-shadow duration-300 hover:shadow-premium"
              >

                {/* Category image */}

                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Dark gradient */}

                <div className="absolute inset-0 -z-10 bg-linear-to-t from-espresso/95 via-espresso/25 to-transparent" />

                {/* Category details */}

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">

                  <div className="mb-3 h-px w-8 bg-caramel transition-all duration-300 group-hover:w-14" />

                  <h3 className="text-xl font-semibold text-soft-white">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-soft-white/80">
                    {category.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between">

                    <span className="text-xs font-medium text-caramel">
                      Explore Category
                    </span>

                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-soft-white backdrop-blur-md transition-all duration-300 group-hover:border-caramel group-hover:bg-caramel group-hover:text-espresso">

                      <ArrowRight size={18} />

                    </span>

                  </div>

                </div>

              </Link>

            </motion.div>
          ))}

        </div>

        {/* Full menu button */}

        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, y: 20 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
          }}
          className="mt-12 flex justify-center"
        >

          <Link
            to="/menu"
            className="btn-primary group"
          >
            Discover Our Full Menu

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
