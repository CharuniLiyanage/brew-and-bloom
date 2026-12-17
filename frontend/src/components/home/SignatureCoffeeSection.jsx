
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Coffee,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import menuService from "../../services/menuService";

function formatPrice(price) {
  if (price === null || price === undefined || price === "") {
    return "Price unavailable";
  }

  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Price unavailable";
  }

  return `Rs. ${amount.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);

  if (!product.imageUrl || failed) {
    return (
      <div className="flex aspect-square w-full items-center justify-center bg-linear-to-br from-cream to-border">
        <Coffee
          size={64}
          strokeWidth={1}
          className="text-coffee/40"
        />
      </div>
    );
  }

  return (
    <img
      src={product.imageUrl}
      alt={product.name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-110"
    />
  );
}

export default function SignatureCoffeeSection() {
  const reduceMotion = useReducedMotion();

  const [coffees, setCoffees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadFeaturedCoffees() {
      setLoading(true);
      setError("");

      try {
        const data =
          await menuService.getFeaturedProducts({
            signal: controller.signal,
          });

        if (!Array.isArray(data)) {
          throw new Error("Invalid featured product response.");
        }

        const featuredCoffees = data
          .filter(
            (product) =>
              product.active !== false &&
              product.available === true &&
              product.featured === true &&
              ["hot-coffee", "cold-beverages"].includes(
                product.categorySlug
              )
          )
          .slice(0, 4);

        if (active) {
          setCoffees(featuredCoffees);
        }
      } catch (err) {
        if (!active || controller.signal.aborted) return;

        setError(
          "We couldn't load our signature coffees. Please try again."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFeaturedCoffees();

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshKey]);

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
          transition={{
            duration: reduceMotion ? 0 : 0.7,
          }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <div className="mb-4 flex items-center justify-center gap-3">

            <span className="h-px w-8 bg-caramel" />

            <Coffee
              size={18}
              className="text-coffee"
            />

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

        {/* Loading state */}

        {loading && (
          <div
            role="status"
            aria-label="Loading signature coffees"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="premium-card animate-pulse"
              >
                <div className="aspect-square bg-border" />

                <div className="space-y-3 p-5">
                  <div className="h-4 w-3/4 rounded bg-border" />
                  <div className="h-3 w-full rounded bg-border" />
                  <div className="h-3 w-2/3 rounded bg-border" />
                  <div className="mt-5 h-8 w-1/2 rounded bg-border" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}

        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-border bg-soft-white p-10 text-center"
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

        {!loading && !error && coffees.length === 0 && (
          <div className="rounded-2xl border border-border bg-soft-white p-10 text-center">

            <Coffee
              size={40}
              className="mx-auto mb-4 text-coffee"
            />

            <h3 className="font-semibold text-espresso">
              Fresh Brews Are Coming
            </h3>

            <p className="mt-2 text-sm text-muted">
              Explore our full menu while we prepare
              our next signature selection.
            </p>

          </div>
        )}

        {/* Dynamic coffee product cards */}

        {!loading && !error && coffees.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {coffees.map((coffee, index) => (
              <motion.article
                key={coffee.id}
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
                className="premium-card group flex flex-col"
              >

                {/* Cloudinary product image */}

                <div className="relative overflow-hidden bg-border">

                  <ProductImage
                    key={`${coffee.id}-${coffee.imageUrl}`}
                    product={coffee}
                  />

                  <span className="absolute left-3 top-3 rounded-full bg-soft-white/95 px-3 py-1.5 text-[10px] font-medium text-coffee shadow-soft backdrop-blur-sm">
                    Signature
                  </span>

                </div>

                {/* Product information */}

                <div className="flex flex-1 flex-col p-5">

                  <h3 className="text-base font-semibold text-espresso">
                    {coffee.name}
                  </h3>

                  <p className="mt-2 flex-1 line-clamp-3 text-xs leading-relaxed text-muted">
                    {coffee.description ||
                      "Beautifully crafted for your coffee moment."}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4">

                    <div>
                      {coffee.hasSizes && (
                        <span className="block text-[10px] text-muted">
                          Base price
                        </span>
                      )}

                      <span className="text-lg font-bold text-coffee">
                        {formatPrice(coffee.basePrice)}
                      </span>
                    </div>

                    <Link
                      to={
                        coffee.categorySlug
                          ? `/menu?category=${encodeURIComponent(
                              coffee.categorySlug
                            )}`
                          : "/menu"
                      }
                      aria-label={`Explore ${coffee.name} in the menu`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-espresso text-soft-white transition-all duration-300 hover:scale-105 hover:bg-coffee"
                    >
                      <ArrowRight size={18} />
                    </Link>

                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Explore menu button */}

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
