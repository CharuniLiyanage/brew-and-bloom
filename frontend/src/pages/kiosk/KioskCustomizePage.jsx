import { useState, useRef } from "react";
import KioskCartSuccessModal from "../../components/kiosk/KioskCartSuccessModal";
import KioskErrorNotification from "../../components/kiosk/KioskErrorNotification";

import { Link } from "react-router-dom";

import {
  ArrowLeft,

  Coffee,
  Sparkles,
  ShoppingBag,
  Loader2,
  RefreshCw,
  AlertCircle,
  SlidersHorizontal,
} from "lucide-react";

import CoffeeSelector from "../../components/customize/CoffeeSelector";
import SizeSelector from "../../components/customize/SizeSelector";
import CustomizationGroup from "../../components/customize/CustomizationGroup";
import QuantitySelector from "../../components/customize/QuantitySelector";
import SpecialInstructions from "../../components/customize/SpecialInstructions";
import CoffeePreview from "../../components/customize/CoffeePreview";
import CoffeePriceSummary from "../../components/customize/CoffeePriceSummary";

import useCoffeeBuilder from "../../hooks/useCoffeeBuilder";
import useCoffeePrice from "../../hooks/useCoffeePrice";

import useKioskCartStore from "../../store/kioskCartStore";
import useTableSessionStore from "../../store/tableSessionStore";

function Section({ number, title, description, children }) {
  return (
    <section className="w-full min-w-0 rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-3 shadow-sm sm:p-5 xl:p-7">

      <div className="mb-4 flex min-w-0 items-start gap-3">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6F4E37] text-sm font-semibold text-white">
          {number}
        </div>

        <div>
          <h3 className="break-words text-base font-semibold text-[#2D1B14] sm:text-lg">
            {title}
          </h3>

          {description && (
            <p className="mt-1 text-xs leading-relaxed text-[#6F4E37] md:text-sm">
              {description}
            </p>
          )}
        </div>

      </div>

      {children}

    </section>
  );
}

function ErrorPanel({ title, message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-3xl border border-red-200 bg-[#FFFCF8] p-8 text-center"
    >

      <AlertCircle
        size={42}
        className="mx-auto mb-4 text-red-500"
      />

      <h3 className="break-words text-base font-semibold text-[#2D1B14] sm:text-lg">
        {title}
      </h3>

      <p className="mt-3 text-sm text-[#6F4E37]">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#6F4E37] px-6 py-3 font-medium text-white"
      >
        <RefreshCw size={18} />
        Try Again
      </button>

    </div>
  );
}

export default function KioskCustomizePage() {
  const [successOpen, setSuccessOpen] = useState(false);
  const submitLock = useRef(false);

  const session = useTableSessionStore(
    (state) => state.session
  );

  const sessionNeedsRefresh = useTableSessionStore(
    (state) => state.needsRefresh
  );

  const isCancelling = useTableSessionStore(
    (state) => state.isCancelling
  );

  // Session-based cart

  const cart = useKioskCartStore(
    (state) => state.cart
  );

  const isCartLoading = useKioskCartStore(
    (state) => state.isLoading
  );

  const isCartMutating = useKioskCartStore(
    (state) => state.isMutating
  );

  const isAddingItem = useKioskCartStore(
    (state) => state.isAddingItem
  );

  const cartNeedsRefresh = useKioskCartStore(
    (state) => state.needsRefresh
  );

  const hasLoadedCart = useKioskCartStore(
    (state) => state.hasLoaded
  );

  const cartError = useKioskCartStore(
    (state) => state.error
  );

const addItem = useKioskCartStore(
    (state) => state.addItem
  );

  const refreshCart = useKioskCartStore(
    (state) => state.refreshCart
  );

  const clearCartMessages = useKioskCartStore(
    (state) => state.clearMessages
  );

  // Existing coffee builder

  const {
    products,
    selectedSlug,
    selectedProduct,

    sizes,
    selectedSize,
    selectedSizeId,

    groups,
    selectedOptions,
    selectedCustomizationOptions,
    customizationOptionIds,

    quantity,
    setQuantity,

    specialInstructions,
    setSpecialInstructions,

    loadingProducts,
    loadingDetails,

    productError,
    detailsError,

    validationErrors,
    isConfigurationValid,

    selectProduct,
    selectSize,
    toggleOption,

    reloadProducts,
    reloadDetails,

  } = useCoffeeBuilder();

  // Backend price calculation

  const {
    price,
    priceError,
    isCalculating,
    isPriceReady,
    retryPrice,

  } = useCoffeePrice({

    productId: selectedProduct?.id || null,

    productSizeId: selectedSizeId || null,

    customizationOptionIds,

    quantity,

    enabled: isConfigurationValid,
  });

  const isActiveSession = Boolean(
    session?.id &&
      session.open &&
      session.status === "ACTIVE" &&
      !sessionNeedsRefresh &&
      !isCancelling
  );

  const controlsDisabled =
    isCartMutating ||
    isCancelling;

  const canSubmitCart = Boolean(
    isActiveSession &&
      selectedProduct?.id &&
      isConfigurationValid &&
      isPriceReady &&
      !isCalculating &&
      !priceError &&
      !isCartLoading &&
      !isCartMutating &&
      !cartNeedsRefresh &&
      hasLoadedCart
  );

  async function handleAddToCart() {

    if (!canSubmitCart || submitLock.current || successOpen) {
      return;
    }

    clearCartMessages();

    const payload = {
      productId: selectedProduct.id,

      productSizeId: selectedSizeId || null,

      customizationOptionIds: [
        ...customizationOptionIds,
      ],

      quantity,

      specialInstructions:
        specialInstructions.trim(),
    };

    submitLock.current = true;

    try {
      const result = await addItem(payload);

      if (result.success) {
        setSuccessOpen(true);
      }
    } finally {
      submitLock.current = false;
    }
  }

  function handleSelectProduct(slug) {
    clearCartMessages();
    selectProduct(slug);
  }

  function handleSelectSize(sizeId) {
    clearCartMessages();
    selectSize(sizeId);
  }

  function handleToggleOption(group, optionId) {
    clearCartMessages();
    toggleOption(group.id, optionId);
  }

  function handleQuantityChange(value) {
    clearCartMessages();
    setQuantity(value);
  }

  function handleInstructionsChange(value) {
    clearCartMessages();
    setSpecialInstructions(value);
  }

  return (
    <div className="kiosk-builder w-full min-w-0 max-w-full space-y-4 sm:space-y-6">

      {/* Top navigation */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <Link
          to="/kiosk/menu"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#6F4E37]/10 bg-[#FFFCF8] px-3 py-3 text-xs font-medium sm:px-5 sm:text-sm text-[#6F4E37] transition hover:bg-[#E7D8C8]"
        >
          <ArrowLeft size={19} />
          Back to Menu
        </Link>

        <Link
          to="/kiosk/cart"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#6F4E37] px-3 py-3 text-xs font-medium sm:px-5 sm:text-sm text-white transition hover:bg-[#4B3023]"
        >
          <ShoppingBag size={19} />

          View Cart

          {hasLoadedCart &&
            !cartNeedsRefresh &&
            cart.totalQuantity > 0 && (
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs">
                {cart.totalQuantity}
              </span>
            )}

        </Link>

      </div>

      {/* Hero section */}

      <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#2D1B14] via-[#4B3023] to-[#6F4E37] px-5 py-5 text-white lg:px-10 lg:py-12">

        <Coffee
          size={230}
          strokeWidth={0.7}
          className="pointer-events-none absolute -bottom-10 -right-5 rotate-[-15deg] text-white/5"
        />

        <div className="relative z-10 max-w-3xl">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C68E58]/30 bg-[#C68E58]/10 px-4 py-2 text-xs font-medium uppercase tracking-widest text-[#E5B98E]">

            <Sparkles size={15} />

            Crafted Especially For You

          </div>

          <h1 className="text-2xl font-semibold leading-tight lg:text-5xl">

            Make It

            <span className="text-[#E5B98E]">
              {" "}Your Own.
            </span>

          </h1>

          <p className="mt-4 hidden max-w-xl text-sm leading-relaxed text-white/70 lg:block lg:text-base">

            Choose your favourite coffee,
            personalize every detail and
            create a cup that feels uniquely yours.

          </p>

          <p className="mt-5 text-sm font-medium text-[#E5B98E]">

            Table {session?.tableNumber}

            {" - "}

            Your personal coffee experience

          </p>

        </div>

      </section>



      <KioskCartSuccessModal
        open={successOpen}
        totalQuantity={cart.totalQuantity}
        onClose={() => {
          setSuccessOpen(false);
          clearCartMessages();
        }}
      />

      <KioskErrorNotification
        message={cartError || (cartNeedsRefresh
          ? "Please refresh your cart before ordering."
          : "")}
        needsRefresh={cartNeedsRefresh}
        isRetrying={isCartLoading}
        onDismiss={cartNeedsRefresh ? undefined : clearCartMessages}
        onRetry={cartNeedsRefresh ? refreshCart : undefined}
      />

      {/* Loading products */}

      {loadingProducts ? (

        <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 rounded-3xl bg-[#FFFCF8]">

          <Loader2
            size={36}
            className="animate-spin text-[#C68E58]"
          />

          <h3 className="font-semibold text-[#2D1B14]">
            Preparing your coffee experience...
          </h3>

          <p className="text-sm text-[#6F4E37]">
            Loading our coffee selection.
          </p>

        </div>

      ) : productError ? (

        <ErrorPanel
          title="Unable to load our coffee selection"
          message={productError}
          onRetry={reloadProducts}
        />

      ) : products.length === 0 ? (

        <div className="rounded-3xl bg-[#FFFCF8] p-12 text-center">

          <Coffee
            size={55}
            className="mx-auto mb-4 text-[#A67B5B]"
          />

          <h3 className="text-xl font-semibold">
            Something delicious is brewing
          </h3>

          <p className="mt-3 text-sm text-[#6F4E37]">
            No customizable drinks are currently available.
          </p>

          <Link
            to="/kiosk/menu"
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#6F4E37] px-6 py-3 text-white"
          >
            <ArrowLeft size={18} />
            Explore Menu
          </Link>

        </div>

      ) : (

        <div className="grid w-full min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] xl:gap-7">

                    {/* Compact selected product - mobile */}

          {selectedProduct && (
            <section className="rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-4 shadow-sm xl:hidden">

              <div className="flex items-center gap-4">

                <div className="relative flex h-20 w-20 shrink-0 sm:h-24 sm:w-24 items-center justify-center overflow-hidden rounded-xl bg-[#F5EFE6]">

                  <Coffee
                    size={36}
                    className="text-[#A67B5B]"
                  />

                  {selectedProduct.imageUrl && (
                    <img
                      key={selectedProduct.imageUrl}
                      src={selectedProduct.imageUrl}
                      alt={selectedProduct.name}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}

                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A67B5B]">
                    Your Selected Coffee
                  </p>

                  <h2 className="mt-1 break-words text-base font-semibold text-[#2D1B14] sm:text-lg">
                    {selectedProduct.name}
                  </h2>

                  <p className="mt-1 text-xs text-[#6F4E37]">
                    {selectedSize?.name || "Standard serving"}
                    {" - "}
                    {quantity} {quantity === 1 ? "drink" : "drinks"}
                  </p>

                  <p
                    aria-live="polite"
                    className="mt-2 text-base font-semibold text-[#6F4E37]"
                  >
                    {isCalculating
                      ? "Calculating..."
                      : isPriceReady && price
                        ? `LKR ${Number(price.totalPrice).toLocaleString("en-LK", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}`
                        : "Complete your selection"}
                  </p>

                </div>

              </div>

              {selectedProduct.description && (
                <p className="mt-3 text-xs leading-relaxed text-[#6F4E37]">
                  {selectedProduct.description}
                </p>
              )}

            </section>
          )}

          {/* Left column - preview and pricing */}

          <aside className="hidden w-full min-w-0 space-y-5 xl:block xl:sticky xl:top-28 xl:max-h-[calc(100dvh-15rem)] xl:overflow-y-auto xl:pr-2">

            <CoffeePreview
              product={selectedProduct}
              selectedSize={selectedSize}
              selectedOptions={selectedCustomizationOptions}
              quantity={quantity}
              loading={loadingDetails}
            />

            <CoffeePriceSummary

              product={selectedProduct}

              selectedSize={selectedSize}

              selectedOptions={selectedCustomizationOptions}

              quantity={quantity}

              price={price}

              priceError={priceError}

              isCalculating={isCalculating}

              isPriceReady={isPriceReady}

              isConfigurationValid={isConfigurationValid}

              validationErrors={validationErrors}

              onRetry={retryPrice}

              onAddToCart={handleAddToCart}

              isAddingToCart={isAddingItem}

              cartDisabled={!canSubmitCart}

              addToCartLabel="Add to Table Cart"

            />

            <div className="rounded-2xl border border-[#C68E58]/20 bg-[#FFFCF8] p-4">

              <div className="flex items-start gap-3">

                <ShoppingBag
                  size={22}
                  className="shrink-0 text-[#C68E58]"
                />

                <div>

                  <p className="text-sm font-semibold text-[#2D1B14]">
                    Ordering for your table
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-[#6F4E37]">

                    Your customized coffee will be added
                    to the shared cart for table{" "}
                    {session?.tableNumber}.

                    No account is required.

                  </p>

                </div>

              </div>

            </div>

          </aside>

          {/* Right column - customization */}

          <div className="w-full min-w-0 max-w-full space-y-4 sm:space-y-5">

            <div className="hidden xl:block">
              <CoffeeSelector
                products={products}
                selectedSlug={selectedSlug}
                onSelect={handleSelectProduct}
                disabled={controlsDisabled}
              />
            </div>

            {loadingDetails ? (

              <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-3xl bg-[#FFFCF8]">

                <Loader2
                  size={30}
                  className="animate-spin text-[#C68E58]"
                />

                <p className="text-sm text-[#6F4E37]">
                  Loading customization options...
                </p>

              </div>

            ) : detailsError ? (

              <ErrorPanel
                title="Unable to load customization options"
                message={detailsError}
                onRetry={reloadDetails}
              />

            ) : selectedProduct ? (

              <>

                {/* Size selection */}

                {sizes.length > 0 && (

                  <Section
                    number="02"
                    title="Choose Your Size"
                    description="Find the perfect amount for your coffee moment."
                  >

                    <SizeSelector

                      sizes={sizes}

                      selectedSizeId={selectedSizeId}

                      onSelect={handleSelectSize}

                      disabled={controlsDisabled}

                    />

                  </Section>

                )}

                {/* Customization groups */}

                {groups.length > 0 && (

                  <Section
                    number="03"
                    title="Personalize Your Coffee"
                    description="Make every detail just the way you like it."
                  >

                    <div className="space-y-6">

                      {groups.map((group) => (

                        <CustomizationGroup

                          key={group.id}

                          group={group}

                          selectedIds={
                            selectedOptions[group.id] || []
                          }

                          onToggle={(groupId, optionId) => handleToggleOption(group, optionId)}

                          disabled={controlsDisabled}

                        />

                      ))}

                    </div>

                  </Section>

                )}

                {/* Quantity */}

                <Section
                  number="04"
                  title="How Many?"
                  description="Enjoy a cup for yourself or share with your table."
                >

                  <QuantitySelector

                    quantity={quantity}

                    onChange={handleQuantityChange}

                    disabled={controlsDisabled}

                  />

                </Section>

                {/* Special instructions */}

                <Section
                  number="05"
                  title="Special Instructions"
                  description="Anything else our barista should know?"
                >

                  <SpecialInstructions

                    value={specialInstructions}

                    onChange={handleInstructionsChange}

                    disabled={controlsDisabled}

                  />

                </Section>

                {/* Configuration reminder */}

                <div className="flex items-start gap-3 rounded-2xl bg-[#E7D8C8]/60 p-5">

                  <SlidersHorizontal
                    size={22}
                    className="shrink-0 text-[#6F4E37]"
                  />

                  <div>

                    <h4 className="text-sm font-semibold text-[#2D1B14]">
                      Made just for you
                    </h4>

                    <p className="mt-1 text-xs leading-relaxed text-[#6F4E37]">

                      Your total updates as you change
                      your selection. Review your choices
                      before adding them to your table cart.

                    </p>

                  </div>

                </div>

              </>

            ) : null}


            {/* Mobile price breakdown */}

            {selectedProduct && !loadingDetails && !detailsError && (
              <details className="overflow-hidden rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] xl:hidden">

                <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-[#6F4E37]">
                  View Price Breakdown
                </summary>

                <CoffeePriceSummary
                  product={selectedProduct}
                  selectedSize={selectedSize}
                  selectedOptions={selectedCustomizationOptions}
                  quantity={quantity}
                  price={price}
                  priceError={priceError}
                  isCalculating={isCalculating}
                  isPriceReady={isPriceReady}
                  isConfigurationValid={isConfigurationValid}
                  validationErrors={validationErrors}
                  onRetry={retryPrice}
                  onAddToCart={handleAddToCart}
                  isAddingToCart={isAddingItem}
                  cartDisabled={!canSubmitCart || successOpen}
                  addToCartLabel="Add to Table Cart"
                />

              </details>
            )}

            {/* Mobile price error and retry */}

            {priceError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 xl:hidden"
              >
                <p className="text-sm text-red-700">
                  {priceError}
                </p>

                <button
                  type="button"
                  onClick={retryPrice}
                  className="mt-2 inline-flex min-h-12 items-center gap-2 font-medium text-red-700"
                >
                  <RefreshCw size={16} />
                  Try Again
                </button>
              </div>
            )}

            {/* Explore other coffees - mobile */}

            <section className="rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-4 shadow-sm xl:hidden">

              <h3 className="text-base font-semibold text-[#2D1B14]">
                Explore Other Coffees
              </h3>

              <p className="mt-1 text-xs text-[#6F4E37]">
                Want to try something different?
              </p>

              <div className="mt-4 flex w-full min-w-0 max-w-full snap-x gap-3 overflow-x-auto overscroll-x-contain pb-3">

                {products
                  .filter((product) => product.slug !== selectedSlug)
                  .map((product) => (

                    <button
                      key={product.id}
                      type="button"
                      disabled={controlsDisabled}
                      onClick={() => {
                        handleSelectProduct(product.slug);
                        window.scrollTo({
                          top: 0,
                          behavior: "instant",
                        });
                      }}
                      className="w-36 shrink-0 snap-start overflow-hidden rounded-xl border border-[#6F4E37]/10 bg-[#F5EFE6] text-left transition hover:border-[#C68E58] disabled:opacity-50"
                    >

                      <div className="relative flex h-24 items-center justify-center overflow-hidden bg-[#E7D8C8]">

                        <Coffee
                          size={30}
                          className="text-[#A67B5B]"
                        />

                        {product.imageUrl && (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            loading="lazy"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        )}

                      </div>

                      <div className="p-3">

                        <p className="text-xs font-semibold text-[#2D1B14]">
                          {product.name}
                        </p>

                        <p className="mt-1 text-xs text-[#6F4E37]">
                          From Rs. {Number(product.basePrice).toLocaleString("en-LK")}
                        </p>

                      </div>

                    </button>

                  ))}

              </div>

              {products.filter((product) => product.slug !== selectedSlug).length === 0 && (
                <p className="mt-3 text-sm text-[#6F4E37]">
                  No other coffees are currently available.
                </p>
              )}

            </section>

</div>

        </div>

      )}

      {selectedProduct && (
        <div className="fixed inset-x-0 bottom-[calc(92px+env(safe-area-inset-bottom))] z-30 border-t border-[#6F4E37]/10 bg-[#FFFCF8] px-4 py-3 shadow-xl xl:hidden">
          <div className="mx-auto flex w-full min-w-0 max-w-3xl items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-[#A67B5B]">
                Your total
              </p>
              <p className="break-words text-base font-semibold text-[#2D1B14] sm:text-lg">
                {isCalculating
                  ? "Calculating..."
                  : isPriceReady && price
                    ? `LKR ${Number(price.totalPrice).toLocaleString("en-LK", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}`
                    : "Not ready"}
              </p>
            </div>

            <button
              type="button"
              disabled={!canSubmitCart || successOpen}
              onClick={handleAddToCart}
              className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#6F4E37] px-4 py-3 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-40"
            >
              {isAddingItem
                ? <Loader2 size={20} className="animate-spin" />
                : <ShoppingBag size={20} />}
              {isAddingItem ? "Adding..." : "Add to Cart"}
            </button>
          </div>
        </div>
      )}

      {selectedProduct && <div className="h-24 xl:hidden" />}

      {/* Bottom message */}

      <div className="flex items-center justify-center gap-2 py-5 text-center text-sm text-[#A67B5B]">

        <Coffee size={19} />

        Your coffee. Your way. Your happy moment.

      </div>

    </div>
  );
}
