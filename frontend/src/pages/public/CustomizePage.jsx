import {
  AlertCircle,
  ArrowRight,
  Coffee,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import CoffeeBuilderHero from "../../components/customize/CoffeeBuilderHero";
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
import useCartSession from "../../hooks/useCartSession";

import useAuthStore from "../../store/authStore";
import useCartStore from "../../store/cartStore";

import {
  saveCoffeeBuilderDraft,
  clearCoffeeBuilderDraft,
} from "../../utils/coffeeBuilderDraft";

function formatPrice(value) {
  return `Rs. ${Number(value).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function CustomizePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    user,
    isAuthenticated,
    isCustomer,
  } = useCartSession();

  const cart = useCartStore(
    (state) => state.cart
  );

  const isCartLoading = useCartStore(
    (state) => state.isLoading
  );

  const isCartMutating = useCartStore(
    (state) => state.isMutating
  );

  const isAddingItem = useCartStore(
    (state) => state.isAddingItem
  );

  const cartNeedsRefresh = useCartStore(
    (state) => state.needsRefresh
  );

  const hasLoadedCart = useCartStore(
    (state) => state.hasLoaded
  );

  const cartError = useCartStore(
    (state) => state.error
  );

  const cartSuccess = useCartStore(
    (state) => state.successMessage
  );

  const addItem = useCartStore(
    (state) => state.addItem
  );

  const refreshCart = useCartStore(
    (state) => state.refreshCart
  );

  const clearCartMessages = useCartStore(
    (state) => state.clearMessages
  );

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

    restoreMessage,
    dismissRestoreMessage,

    selectProduct,
    selectSize,
    toggleOption,

    reloadProducts,
    reloadDetails,
  } = useCoffeeBuilder();

  const {
    price,
    priceError,
    isCalculating,
    isPriceReady,
    retryPrice,
  } = useCoffeePrice({
    productId: selectedProduct?.id || null,
    productSizeId: selectedSizeId,
    customizationOptionIds,
    quantity,
    enabled: isConfigurationValid,
  });

  const controlsDisabled = isCartMutating;

  const isStaffAccount =
    isAuthenticated &&
    user &&
    user.role !== "CUSTOMER";

  const canSubmitCart =
    isConfigurationValid &&
    isPriceReady &&
    !isCartMutating &&
    !isCartLoading &&
    !cartNeedsRefresh &&
    !isStaffAccount;

  // Navigate to Shopping Cart

  function handleViewCart() {
    navigate("/cart");
  }

  // Add configured product to cart

  async function handleAddToCart() {
    if (
      !canSubmitCart ||
      !selectedProduct ||
      !price
    ) {
      return;
    }

    const auth = useAuthStore.getState();

    const validSession =
      auth.isAuthenticated &&
      auth.accessToken &&
      auth.expiresAt &&
      Date.now() < auth.expiresAt;

    // Guests must sign in before adding items.

    if (!validSession) {
      if (auth.isAuthenticated) {
        auth.logout();
      }

      const saved = saveCoffeeBuilderDraft({
        productId: selectedProduct.id,
        productSlug: selectedProduct.slug,
        productSizeId: selectedSizeId || null,
        customizationOptionIds,
        quantity,
        specialInstructions,
      });

      if (!saved) {
        window.alert(
          "Your browser could not save your customization. You can still sign in, but you may need to select your coffee options again."
        );
      }

      const returnParams = new URLSearchParams(
        location.search
      );

      returnParams.set(
        "product",
        selectedProduct.slug
      );

      navigate("/login", {
        state: {
          from: {
            pathname: "/customize",
            search: `?${returnParams.toString()}`,
            hash: "",
          },
        },
      });

      return;
    }

    if (auth.user?.role !== "CUSTOMER") {
      return;
    }

    clearCartMessages();

    const payload = {
      productId: selectedProduct.id,

      productSizeId:
        selectedSizeId || null,

      customizationOptionIds: [
        ...customizationOptionIds,
      ],

      quantity,

      specialInstructions:
        specialInstructions.trim() || null,
    };

    const result = await addItem(payload);

    if (result.success) {
      clearCoffeeBuilderDraft();
      dismissRestoreMessage();
      retryPrice();
    }
  }

  // Product selection

  function handleProductChange(slug) {
    if (controlsDisabled) return;

    clearCartMessages();
    selectProduct(slug);
  }

  // Size selection

  function handleSizeChange(sizeId) {
    if (controlsDisabled) return;

    clearCartMessages();
    selectSize(sizeId);
  }

  // Customization selection

  function handleOptionChange(groupId, optionId) {
    if (controlsDisabled) return;

    clearCartMessages();
    toggleOption(groupId, optionId);
  }

  // Quantity selection

  function handleQuantityChange(value) {
    if (controlsDisabled) return;

    clearCartMessages();
    setQuantity(value);
  }

  // Special instructions

  function handleInstructionsChange(value) {
    if (controlsDisabled) return;

    clearCartMessages();
    setSpecialInstructions(value);
  }

  return (
    <div className="min-h-screen bg-cream">

      <CoffeeBuilderHero />

      <section className="section-container py-10 md:py-16">

        {restoreMessage && (
          <div
            role="status"
            className={`mb-6 flex flex-wrap items-start gap-3 rounded-2xl border p-4 ${
              restoreMessage.type === "warning"
                ? "border-warning/30 bg-warning/10 text-coffee"
                : "border-success/20 bg-success/5 text-success"
            }`}
          >
            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0"
            />

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold">
                {restoreMessage.type === "warning"
                  ? "Please Review Your Coffee"
                  : "Your Coffee Is Ready to Review"}
              </h3>

              <p className="mt-1 text-xs leading-relaxed">
                {restoreMessage.text}
              </p>
            </div>

            <button
              type="button"
              onClick={dismissRestoreMessage}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {loadingProducts ? (

          <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-border bg-soft-white p-8">

            <LoaderCircle
              size={36}
              className="animate-spin text-coffee"
            />

            <p className="mt-4 text-sm text-muted">
              Preparing your coffee experience...
            </p>

          </div>

        ) : productError ? (

          <div className="rounded-3xl border border-border bg-soft-white p-8 text-center">

            <AlertCircle
              size={38}
              className="mx-auto text-danger"
            />

            <h2 className="mt-4 text-xl font-semibold text-espresso">
              Unable to Load Coffee Builder
            </h2>

            <p className="mt-2 text-sm text-muted">
              {productError}
            </p>

            <button
              type="button"
              onClick={reloadProducts}
              className="btn-primary mt-5"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

          </div>

        ) : products.length === 0 ? (

          <div className="rounded-3xl border border-border bg-soft-white p-10 text-center">

            <Coffee
              size={50}
              className="mx-auto text-coffee-light"
            />

            <h2 className="mt-4 text-xl font-semibold text-espresso">
              Something Delicious Is Brewing
            </h2>

            <p className="mt-2 text-sm text-muted">
              No customizable drinks are currently available.
            </p>

            <button
              type="button"
              onClick={reloadProducts}
              className="btn-secondary mt-5"
            >
              <RefreshCw size={16} />
              Refresh Menu
            </button>

          </div>

        ) : (

          <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr]">

            {/* Left Column - Preview and Pricing */}

            <aside className="space-y-5 lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto lg:pr-2">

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

                addToCartLabel={
                  !isAuthenticated
                    ? "Sign In to Add to Cart"
                    : "Add to Cart"
                }
              />

              {/* Guest Notice */}

              {!isAuthenticated && (

                <div className="rounded-2xl border border-caramel/30 bg-soft-white p-4">

                  <p className="text-xs leading-relaxed text-muted">
                    You can customize your favorite drink
                    without an account. Sign in as a customer
                    when you are ready to add it to your cart.
                  </p>

                </div>

              )}

              {/* Staff Account Notice */}

              {isStaffAccount && (

                <div className="rounded-2xl border border-caramel/30 bg-soft-white p-4">

                  <p className="text-xs leading-relaxed text-coffee">
                    Shopping carts are available for customer
                    accounts only.
                  </p>

                </div>

              )}

              {/* Cart Feedback */}

              {isCustomer && (

                <CartFeedback
                  successMessage={cartSuccess}
                  error={cartError}
                  needsRefresh={cartNeedsRefresh}
                  isRefreshing={isCartLoading}
                  onDismiss={clearCartMessages}
                  onRefresh={refreshCart}
                  onViewCart={handleViewCart}
                />

              )}

              {/* Current Shopping Cart Summary */}

              {isCustomer &&
                hasLoadedCart &&
                cart &&
                !cartNeedsRefresh && (

                  <div className="rounded-2xl border border-border bg-soft-white p-5 shadow-soft">

                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-coffee">

                        <ShoppingBag size={20} />

                      </div>

                      <div>

                        <h3 className="text-sm font-semibold text-espresso">
                          Your Shopping Cart
                        </h3>

                        <p className="mt-1 text-xs text-muted">

                          {cart.totalQuantity}{" "}

                          {cart.totalQuantity === 1
                            ? "item"
                            : "items"}

                          {" · "}

                          {cart.itemCount} cart lines

                        </p>

                      </div>

                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">

                      <span className="text-xs text-muted">
                        Cart subtotal
                      </span>

                      <span className="text-lg font-semibold text-coffee">
                        {formatPrice(cart.subtotal)}
                      </span>

                    </div>

                    {cart.invalidItemCount > 0 && (

                      <p className="mt-3 text-xs text-danger">

                        {cart.invalidItemCount} cart item(s)
                        require attention. The subtotal
                        excludes invalid items.

                      </p>

                    )}

                    {/* View Shopping Cart Button */}

                    <button
                      type="button"
                      onClick={handleViewCart}
                      disabled={isCartMutating}
                      className="btn-primary mt-5 w-full"
                    >

                      <ShoppingBag size={17} />

                      View Shopping Cart

                      <ArrowRight size={16} />

                    </button>

                  </div>

                )}

            </aside>

            {/* Right Column - Customization Controls */}

            <div className="space-y-5">

              <div className="flex items-center gap-3">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-espresso text-caramel">

                  <SlidersHorizontal size={22} />

                </div>

                <div>

                  <h2 className="text-xl font-semibold text-espresso">
                    Customize Your Coffee
                  </h2>

                  <p className="mt-1 text-xs text-muted">
                    Make every little detail yours.
                  </p>

                </div>

              </div>

              <CoffeeSelector
                products={products}
                selectedSlug={selectedSlug}
                onSelect={handleProductChange}
                disabled={controlsDisabled}
              />

              {loadingDetails ? (

                <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-border bg-soft-white p-6">

                  <LoaderCircle
                    size={30}
                    className="animate-spin text-coffee"
                  />

                  <p className="mt-3 text-sm text-muted">
                    Loading customization options...
                  </p>

                </div>

              ) : detailsError ? (

                <div className="rounded-2xl border border-border bg-soft-white p-6 text-center">

                  <AlertCircle
                    size={30}
                    className="mx-auto text-danger"
                  />

                  <p className="mt-3 text-sm text-muted">
                    {detailsError}
                  </p>

                  <button
                    type="button"
                    onClick={reloadDetails}
                    className="btn-secondary mt-4"
                  >

                    <RefreshCw size={15} />

                    Try Again

                  </button>

                </div>

              ) : selectedProduct && (

                <>

                  <SizeSelector
                    sizes={sizes}
                    selectedSizeId={selectedSizeId}
                    onSelect={handleSizeChange}
                    disabled={controlsDisabled}
                  />

                  {groups.map((group) => (

                    <CustomizationGroup
                      key={group.id}
                      group={group}
                      selectedIds={
                        selectedOptions[group.id] || []
                      }
                      onToggle={handleOptionChange}
                      disabled={controlsDisabled}
                    />

                  ))}

                  <SpecialInstructions
                    value={specialInstructions}
                    onChange={handleInstructionsChange}
                    disabled={controlsDisabled}
                  />

                  {/* Quantity Selection */}

                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-soft-white p-5 shadow-soft md:p-6">

                    <div>

                      <h3 className="text-sm font-semibold text-espresso">
                        Quantity
                      </h3>

                      <p className="mt-1 text-xs text-muted">
                        How many would you like?
                      </p>

                    </div>

                    <QuantitySelector
                      quantity={quantity}
                      onChange={handleQuantityChange}
                      disabled={controlsDisabled}
                    />

                  </div>

                  {/* Mobile Add to Cart Section */}

                  <div className="space-y-4 rounded-2xl border border-border bg-soft-white p-5 shadow-soft lg:hidden">

                    <div
                      aria-live="polite"
                      className="flex items-center justify-between gap-4"
                    >

                      <div>

                        <p className="text-xs text-muted">
                          Your total
                        </p>

                        <p className="mt-1 text-xl font-semibold text-coffee">

                          {isPriceReady
                            ? formatPrice(price.totalPrice)
                            : "LKR —"}

                        </p>

                      </div>

                      {isCalculating && (

                        <LoaderCircle
                          size={22}
                          className="animate-spin text-coffee"
                        />

                      )}

                    </div>

                    <button
                      type="button"
                      disabled={!canSubmitCart}
                      onClick={handleAddToCart}
                      className="btn-primary w-full disabled:cursor-not-allowed"
                    >

                      {isAddingItem ? (

                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />

                      ) : (

                        <ShoppingBag size={18} />

                      )}

                      {isAddingItem
                        ? "Adding to Cart..."
                        : !isAuthenticated
                          ? "Sign In to Add to Cart"
                          : "Add to Cart"}

                    </button>

                    {isCustomer && (

                      <CartFeedback
                        successMessage={cartSuccess}
                        error={cartError}
                        needsRefresh={cartNeedsRefresh}
                        isRefreshing={isCartLoading}
                        onDismiss={clearCartMessages}
                        onRefresh={refreshCart}
                        onViewCart={handleViewCart}
                      />

                    )}

                    {isCustomer &&
                      hasLoadedCart &&
                      cart &&
                      cart.itemCount > 0 && (

                        <button
                          type="button"
                          onClick={handleViewCart}
                          disabled={isCartMutating}
                          className="btn-secondary w-full"
                        >

                          <ShoppingBag size={17} />

                          View Shopping Cart

                          <ArrowRight size={16} />

                        </button>

                      )}

                  </div>

                </>

              )}

            </div>

          </div>

        )}

      </section>

    </div>
  );
}