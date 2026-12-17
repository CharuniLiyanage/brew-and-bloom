import { useState } from "react";
import {
  Coffee,
  Image as ImageIcon,
  LoaderCircle,
  Sparkles,
  CupSoda,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import CoffeeCupVisual from "./CoffeeCupVisual";

export default function CoffeePreview({
  product,
  selectedSize,
  selectedOptions = [],
  quantity = 1,
  loading = false,
}) {
  const [previewMode, setPreviewMode] = useState("visual");
  const [failedImageUrl, setFailedImageUrl] = useState(null);

  const reduceMotion = useReducedMotion();

  const canShowImage =
    Boolean(product?.imageUrl) &&
    failedImageUrl !== product?.imageUrl;

  const showProductImage =
    previewMode === "image" && canShowImage;

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-soft-white p-5 shadow-soft md:p-6">

      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2">

          <Sparkles
            size={17}
            className="text-caramel"
          />

          <span className="text-xs font-semibold uppercase tracking-widest text-coffee">
            Live Preview
          </span>

        </div>

        <div className="flex rounded-full border border-border bg-cream p-1">

          <button
            type="button"
            aria-label="Show interactive preview"
            aria-pressed={!showProductImage}
            onClick={() => setPreviewMode("visual")}
            className={`rounded-full px-3 py-2 transition ${
              !showProductImage
                ? "bg-espresso text-soft-white"
                : "text-coffee hover:bg-border"
            }`}
          >
            <CupSoda size={16} />
          </button>

          <button
            type="button"
            aria-label="Show product photograph"
            aria-pressed={showProductImage}
            disabled={!canShowImage}
            onClick={() => setPreviewMode("image")}
            className={`rounded-full px-3 py-2 transition disabled:cursor-not-allowed disabled:opacity-30 ${
              showProductImage
                ? "bg-espresso text-soft-white"
                : "text-coffee hover:bg-border"
            }`}
          >
            <ImageIcon size={16} />
          </button>

        </div>

      </div>

      {/* Preview area */}
      <div className="relative flex aspect-square max-h-[420px] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-cream to-[#e5d4c1]">

        {loading ? (

          <div className="flex flex-col items-center gap-3">

            <LoaderCircle
              size={34}
              className="animate-spin text-coffee"
            />

            <span className="text-xs text-muted">
              Preparing your drink...
            </span>

          </div>

        ) : !product ? (

          <div className="flex flex-col items-center gap-4">

            <Coffee
              size={85}
              strokeWidth={1}
              className="text-coffee-light"
            />

            <p className="text-sm text-muted">
              Choose your favorite drink
            </p>

          </div>

        ) : showProductImage ? (

          <motion.img
            key={product.imageUrl}
            src={product.imageUrl}
            alt={product.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: reduceMotion ? 0 : 0.35,
            }}
            onError={() =>
              setFailedImageUrl(product.imageUrl)
            }
            className="h-full w-full object-cover"
          />

        ) : (

          <motion.div
            key={product.id}
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : 10,
            }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.35,
            }}
            className="h-full w-full p-3"
          >

            <CoffeeCupVisual
              product={product}
              selectedSize={selectedSize}
              selectedOptions={selectedOptions}
            />

          </motion.div>

        )}

        {product && !loading && (

          <span className="absolute left-3 top-3 rounded-full bg-soft-white/90 px-3 py-1.5 text-[10px] font-medium uppercase tracking-widest text-coffee shadow-soft">

            {showProductImage
              ? "Product Photo"
              : "Your Creation"}

          </span>

        )}

        {quantity > 1 && product && !loading && (

          <span className="absolute right-3 top-3 rounded-full bg-espresso px-3 py-1.5 text-xs font-semibold text-white">
            × {quantity}
          </span>

        )}

      </div>

      {/* Product information */}
      <div className="mt-5 text-center">

        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-caramel">
          Crafted especially for you
        </p>

        <h2 className="mt-2 text-xl font-semibold text-espresso md:text-2xl">
          {product?.name || "Your Perfect Coffee"}
        </h2>

        {selectedSize && (

          <p className="mt-2 text-sm font-medium text-coffee">

            {selectedSize.name}

            {selectedSize.volumeMl
              ? ` · ${selectedSize.volumeMl} ml`
              : ""}

          </p>

        )}

        {product?.description && (

          <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-muted">
            {product.description}
          </p>

        )}

      </div>

      {/* Selected customization labels */}
      {selectedOptions.length > 0 && !loading && (

        <div className="mt-5 flex flex-wrap justify-center gap-2">

          {selectedOptions.map((option) => (

            <motion.span
              key={option.id}
              initial={{
                opacity: 0,
                scale: reduceMotion ? 1 : 0.9,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              className="rounded-full border border-caramel/25 bg-cream px-3 py-1.5 text-[11px] font-medium text-coffee"
            >
              {option.name}
            </motion.span>

          ))}

        </div>

      )}

      <p className="mt-5 border-t border-border pt-4 text-center text-[10px] leading-relaxed text-muted">

        {showProductImage
          ? "Product photograph shows the standard drink."
          : "Illustrative preview. Actual drink appearance may vary."}

      </p>

    </section>
  );
}