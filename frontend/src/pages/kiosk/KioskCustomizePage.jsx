import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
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
import CartFeedback from "../../components/customize/CartFeedback";

import useCoffeeBuilder from "../../hooks/useCoffeeBuilder";
import useCoffeePrice from "../../hooks/useCoffeePrice";

import useKioskCartStore from "../../store/kioskCartStore";
import useTableSessionStore from "../../store/tableSessionStore";

function Section({ number, title, description, children }) {
  return (
    <section className="rounded-[26px] border border-[#6F4E37]/10 bg-[#FFFCF8] p-5 shadow-sm md:p-7">

      <div className="mb-6 flex items-start gap-4">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6F4E37] text-sm font-semibold text-white">
          {number}
        </div>

        <div>
          <h3 className="text-lg font-semibold text-[#2D1B14]">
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

      <h3 className="text-lg font-semibold text-[#2D1B14]">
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
  const navigate = useNavigate();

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

  const cartSuccess = useKioskCartStore(
    (state) => state.successMessage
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

    if (!canSubmitCart) {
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

    await addItem(payload);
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
    toggleOption(group, optionId);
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
    <div className="space-y-7">

      {/* Top navigation */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <Link
          to="/kiosk/menu"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#6F4E37]/10 bg-[#FFFCF8] px-5 py-3 text-sm font-medium text-[#6F4E37] transition hover:bg-[#E7D8C8]"
        >
          <ArrowLeft size={19} />
          Back to Menu
        </Link>

        <Link
          to="/kiosk/cart"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#6F4E37] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#4B3023]"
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

      <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#2D1B14] via-[#4B3023] to-[#6F4E37] px-6 py-10 text-white md:px-10 md:py-12">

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

          <h1 className="text-3xl font-semibold leading-tight md:text-5xl">

            Make It

            <span className="text-[#E5B98E]">
              {" "}Your Own.
            </span>

          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 md:text-base">

            Choose your favourite coffee,
            personalize every detail and
            create a cup that feels uniquely yours.

          </p>

          <p className="mt-5 text-sm font-medium text-[#E5B98E]">

            Table {session?.tableNumber}

            {" Â· "}

            Your personal coffee experience

          </p>

        </div>

      </section>

      {/* Cart feedback */}

      <CartFeedback
        successMessage={cartSuccess}
        error={cartError}
        needsRefresh={cartNeedsRefresh}
        isRefreshing={isCartLoading}
        onDismiss={clearCartMessages}
        onRefresh={refreshCart}
        onViewCart={() => {
          navigate("/kiosk/cart");
        }}
      />

      {cartSuccess && !cartError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4">

          <p className="text-sm font-medium text-green-800">
            Your selection is ready in the table cart.
          </p>

          <Link
            to="/kiosk/cart"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-700 px-4 py-2 text-sm font-medium text-white"
          >
            View Your Cart
            <ArrowRight size={17} />
          </Link>

        </div>
      )}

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

        <div className="grid items-start gap-7 xl:grid-cols-[0.85fr_1.15fr]">

          {/* Left column - preview and pricing */}

          <aside className="space-y-5 xl:sticky xl:top-28 xl:max-h-[calc(100dvh-15rem)] xl:overflow-y-auto xl:pr-2">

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

          <div className="space-y-5">

            <Section
              number="01"
              title="Choose Your Coffee"
              description="Start with your favourite drink."
            >

              <CoffeeSelector

                products={products}

                selectedSlug={selectedSlug}

                onSelect={handleSelectProduct}

                disabled={controlsDisabled}

              />

            </Section>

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

                          onToggle={(optionId) =>
                            handleToggleOption(
                              group,
                              optionId
                            )
                          }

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

          </div>

        </div>

      )}

      {/* Bottom message */}

      <div className="flex items-center justify-center gap-2 py-5 text-center text-sm text-[#A67B5B]">

        <Coffee size={19} />

        Your coffee. Your way. Your happy moment.

      </div>

    </div>
  );
}
