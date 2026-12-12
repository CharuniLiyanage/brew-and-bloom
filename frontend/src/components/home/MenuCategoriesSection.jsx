
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Utensils,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import menuService from "../../services/menuService";

function CategoryImage({ category }) {
  const [failed, setFailed] = useState(false);

  if (!category.imageUrl || failed) {
    return (
      <div className="absolute inset-0 -z-20 flex items-center justify-center bg-linear-to-br from-coffee to-espresso">
        <Utensils
          size={64}
          strokeWidth={1}
          className="text-cream/30"
        />
      </div>
    );
  }

  return (
    <img
      src={category.imageUrl}
      alt={category.name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
    />
  );
}

export default function MenuCategoriesSection() {
  const reduceMotion = useReducedMotion();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadCategories() {
      setLoading(true);
      setError("");

      try {
        const data = await menuService.getCategories({
          signal: controller.signal,
        });

        if (!Array.isArray(data)) {
          throw new Error("Invalid category response.");
        }

        const activeCategories = data
          .filter((category) => category.active !== false)
          .sort(
            (a, b) =>
              (a.displayOrder ?? 0) -
                (b.displayOrder ?? 0) ||
              a.name.localeCompare(b.name)
          );

        if (active) {
          setCategories(activeCategories);
        }
      } catch (err) {
        if (!active || controller.signal.aborted) return;

        setError(
          "We couldn't load our menu categories. Please try again."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshKey]);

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

        {/* Loading state */}

        {loading && (
          <div
            role="status"
            aria-label="Loading menu categories"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="aspect-[4/5] animate-pulse rounded-[1.5rem] bg-border"
              />
            ))}
          </div>
        )}

        {/* Error state */}

        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-border bg-cream p-10 text-center"
          >
            <AlertCircle
              size={32}
              className="mx-auto mb-4 text-coffee"
            />

            <p className="text-sm text-muted">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRefreshKey((key) => key + 1)}
              className="btn-secondary mt-5"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty state */}

        {!loading && !error && categories.length === 0 && (
          <div className="rounded-2xl border border-border bg-cream p-10 text-center">

            <Utensils
              size={36}
              className="mx-auto mb-4 text-coffee"
            />

            <h3 className="font-semibold text-espresso">
              Something Delicious Is Coming
            </h3>

            <p className="mt-2 text-sm text-muted">
              Our menu categories will be available soon.
            </p>

          </div>
        )}

        {/* Dynamic category cards */}

        {!loading && !error && categories.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
              categories.length === 5
                ? "lg:grid-cols-3 xl:grid-cols-5"
                : "lg:grid-cols-4"
            }`}
          >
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
                  delay: reduceMotion
                    ? 0
                    : Math.min(index * 0.12, 0.6),
                }}
              >
                <Link
                  to={`/menu?category=${encodeURIComponent(
                    category.slug
                  )}`}
                  className="group relative isolate block aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-coffee shadow-card transition-shadow duration-300 hover:shadow-premium"
                >

                  {/* Cloudinary category image */}

                  <CategoryImage
                    key={`${category.id}-${category.imageUrl}`}
                    category={category}
                  />

                  {/* Dark gradient */}

                  <div className="absolute inset-0 -z-10 bg-linear-to-t from-espresso/95 via-espresso/25 to-transparent" />

                  {/* Category details */}

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">

                    <div className="mb-3 h-px w-8 bg-caramel transition-all duration-300 group-hover:w-14" />

                    <h3 className="text-xl font-semibold text-soft-white">
                      {category.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-soft-white/80">
                      {category.description ||
                        "Discover something delicious."}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-2">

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
        )}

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
