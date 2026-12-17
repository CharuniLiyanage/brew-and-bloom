import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useSearchParams } from "react-router-dom";

import menuService from "../services/menuService";
import useAuthStore from "../store/authStore";

import {
  clearCoffeeBuilderDraft,
  restoreCoffeeBuilderDraft,
} from "../utils/coffeeBuilderDraft";

export default function useCoffeeBuilder() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const requestedSlug =
    searchParams.get("product") || "";

  const [products, setProducts] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState("");
  const [details, setDetails] = useState(null);

  const [selectedSizeId, setSelectedSizeId] =
    useState(null);

  const [selectedOptions, setSelectedOptions] =
    useState({});

  const [quantity, setQuantity] = useState(1);

  const [specialInstructions, setSpecialInstructions] =
    useState("");

  const [loadingProducts, setLoadingProducts] =
    useState(true);

  const [loadingDetails, setLoadingDetails] =
    useState(false);

  const [productError, setProductError] = useState("");
  const [detailsError, setDetailsError] = useState("");

  const [restoreMessage, setRestoreMessage] =
    useState(null);

  const [productReload, setProductReload] = useState(0);
  const [detailsReload, setDetailsReload] = useState(0);

  // Load customizable products.

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoadingProducts(true);
      setProductError("");

      try {
        const response =
          await menuService.getCustomizableProducts({
            signal: controller.signal,
          });

        if (controller.signal.aborted) return;

        const availableProducts = response.filter(
          (product) => product.active && product.available
        );

        if (
          requestedSlug &&
          !availableProducts.some(
            (product) => product.slug === requestedSlug
          )
        ) {
          const requestedDetails =
            await menuService.getProductDetails(
              requestedSlug,
              { signal: controller.signal }
            );

          if (controller.signal.aborted) return;

          const requestedProduct = requestedDetails?.product;

          if (
            requestedProduct?.active &&
            requestedProduct?.available &&
            requestedProduct.slug === requestedSlug
          ) {
            availableProducts.push(requestedProduct);
          }
        }

        setProducts(availableProducts);
      } catch (error) {
        if (controller.signal.aborted) return;

        setProducts([]);
        setSelectedSlug("");
        setDetails(null);

        setProductError(
          error.response?.data?.message ||
            "Unable to load customizable products."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingProducts(false);
        }
      }
    }

    loadProducts();

    return () => controller.abort();
  }, [productReload, requestedSlug]);

  // Synchronize selected product with the URL.

  useEffect(() => {
    if (loadingProducts || productError) return;

    if (products.length === 0) {
      setSelectedSlug("");
      setDetails(null);
      return;
    }

    const requestedProduct = products.find(
      (product) => product.slug === requestedSlug
    );

    // Do not silently substitute another product
    // when the requested product is unavailable.

    if (requestedSlug && !requestedProduct) {
      setSelectedSlug("");
      setDetails(null);
      setSelectedSizeId(null);
      setSelectedOptions({});
      setLoadingDetails(false);

      setDetailsError(
        "The requested product is no longer available. Please select another drink."
      );

      return;
    }

    const nextSlug =
      requestedProduct?.slug ||
      products[0]?.slug ||
      "";

    if (nextSlug === selectedSlug) return;

    setDetails(null);
    setDetailsError("");
    setSelectedSizeId(null);
    setSelectedOptions({});
    setQuantity(1);
    setSpecialInstructions("");
    setLoadingDetails(Boolean(nextSlug));
    setSelectedSlug(nextSlug);
  }, [
    products,
    requestedSlug,
    selectedSlug,
    loadingProducts,
    productError,
  ]);

  // Load selected product configuration.

  useEffect(() => {
    if (!selectedSlug) {
      setDetails(null);
      setLoadingDetails(false);
      return;
    }

    const controller = new AbortController();

    async function loadDetails() {
      setLoadingDetails(true);
      setDetailsError("");
      setDetails(null);
      setSelectedSizeId(null);
      setSelectedOptions({});

      try {
        const response =
          await menuService.getProductDetails(
            selectedSlug,
            { signal: controller.signal }
          );

        if (controller.signal.aborted) return;

        if (
          !response.product?.active ||
          !response.product?.available ||
          response.product.slug !== selectedSlug
        ) {
          throw new Error(
            "This product is currently unavailable."
          );
        }

        const availableSizes = (response.sizes || [])
          .filter((size) => size.available)
          .sort(
            (a, b) =>
              a.displayOrder - b.displayOrder
          );

        const groups = (response.customizationGroups || [])
          .filter(
            (assignment) =>
              assignment.active &&
              assignment.customizationGroup?.active
          )
          .sort(
            (a, b) =>
              a.displayOrder - b.displayOrder
          )
          .map((assignment) => {
            const group = assignment.customizationGroup;

            return {
              ...group,
              options: (group.options || [])
                .filter(
                  (option) =>
                    option.active && option.available
                )
                .sort(
                  (a, b) =>
                    a.displayOrder - b.displayOrder
                ),
            };
          });

        const defaultSize =
          availableSizes.find((size) => size.defaultSize) ||
          availableSizes[0] ||
          null;

        const defaultSelections = {};

        groups.forEach((group) => {
          defaultSelections[group.id] = group.options
            .filter((option) => option.defaultOption)
            .slice(0, group.maxSelections)
            .map((option) => option.id);
        });

        const auth = useAuthStore.getState();

        const canRestore =
          auth.isAuthenticated &&
          auth.user?.role === "CUSTOMER" &&
          auth.accessToken &&
          auth.expiresAt &&
          Date.now() < auth.expiresAt;

        const restored = canRestore
          ? restoreCoffeeBuilderDraft({
              product: response.product,
              sizes: availableSizes,
              groups,
            })
          : null;

        if (restored) {
          setSelectedSizeId(restored.selectedSizeId);

          setSelectedOptions(
            restored.selectedOptions
          );

          setQuantity(restored.quantity);

          setSpecialInstructions(
            restored.specialInstructions
          );

          setRestoreMessage({
            type: restored.configurationChanged
              ? "warning"
              : "success",

            text: restored.configurationChanged
              ? "Your saved coffee has been restored, but some selections have changed. Please review your customization before adding it to your cart."
              : "Welcome back! Your coffee customization has been restored. Review your selections and add your coffee to the cart.",
          });
        } else {
          setSelectedSizeId(defaultSize?.id || null);
          setSelectedOptions(defaultSelections);
        }

        setDetails({
          product: response.product,
          sizes: availableSizes,
          groups,
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        setDetailsError(
          error.response?.data?.message ||
            error.message ||
            "Unable to load product configuration."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingDetails(false);
        }
      }
    }

    loadDetails();

    return () => controller.abort();
  }, [selectedSlug, detailsReload]);

  function selectProduct(slug) {
    if (
      slug === selectedSlug ||
      !products.some((product) => product.slug === slug)
    ) {
      return;
    }

    setDetails(null);
    setDetailsError("");
    setLoadingDetails(true);
    setSelectedSizeId(null);
    setSelectedOptions({});
    setQuantity(1);
    setSpecialInstructions("");

    clearCoffeeBuilderDraft();
    setRestoreMessage(null);

    // URL becomes the source of product selection.

    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        next.set("product", slug);

        return next;
      },
      { replace: true }
    );
  }

  function selectSize(sizeId) {
    if (
      details?.sizes.some((size) => size.id === sizeId)
    ) {
      setSelectedSizeId(sizeId);
    }
  }

  function toggleOption(groupId, optionId) {
    const group = details?.groups.find(
      (item) => item.id === groupId
    );

    if (
      !group ||
      group.maxSelections < 1 ||
      !group.options.some(
        (option) => option.id === optionId
      )
    ) {
      return;
    }

    setSelectedOptions((previous) => {
      const current = previous[groupId] || [];
      const alreadySelected = current.includes(optionId);

      // Single selection group.

      if (group.maxSelections === 1) {
        if (alreadySelected && group.minSelections > 0) {
          return previous;
        }

        return {
          ...previous,
          [groupId]: alreadySelected ? [] : [optionId],
        };
      }

      // Multiple selection group.

      if (alreadySelected) {
        return {
          ...previous,
          [groupId]: current.filter(
            (id) => id !== optionId
          ),
        };
      }

      if (current.length >= group.maxSelections) {
        return previous;
      }

      return {
        ...previous,
        [groupId]: [...current, optionId],
      };
    });
  }

  const selectedProduct = details?.product || null;

  const sizes = useMemo(
    () => details?.sizes || [],
    [details]
  );

  const groups = useMemo(
    () => details?.groups || [],
    [details]
  );

  const selectedSize =
    sizes.find((size) => size.id === selectedSizeId) ||
    null;

  const selectedCustomizationOptions = useMemo(() => {
    return groups.flatMap((group) =>
      group.options
        .filter((option) =>
          (selectedOptions[group.id] || []).includes(
            option.id
          )
        )
        .map((option) => ({
          ...option,
          groupId: group.id,
          groupName: group.name,
        }))
    );
  }, [groups, selectedOptions]);

  const customizationOptionIds = useMemo(
    () =>
      selectedCustomizationOptions.map(
        (option) => option.id
      ),
    [selectedCustomizationOptions]
  );

  const validationErrors = useMemo(() => {
    const errors = [];

    if (!selectedProduct) {
      errors.push("Please select a product.");
      return errors;
    }

    if (
      (selectedProduct.hasSizes || sizes.length > 0) &&
      !selectedSize
    ) {
      errors.push("Please select an available size.");
    }

    groups.forEach((group) => {
      const count =
        (selectedOptions[group.id] || []).length;

      if (count < group.minSelections) {
        errors.push(
          `Please select at least ${group.minSelections} option(s) for ${group.name}.`
        );
      }

      if (count > group.maxSelections) {
        errors.push(
          `Select a maximum of ${group.maxSelections} option(s) for ${group.name}.`
        );
      }
    });

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    ) {
      errors.push("Quantity must be between 1 and 20.");
    }

    if (specialInstructions.length > 500) {
      errors.push(
        "Special instructions cannot exceed 500 characters."
      );
    }

    if (customizationOptionIds.length > 50) {
      errors.push(
        "A maximum of 50 customization options is allowed."
      );
    }

    return errors;
  }, [
    selectedProduct,
    selectedSize,
    sizes,
    groups,
    selectedOptions,
    quantity,
    specialInstructions,
    customizationOptionIds,
  ]);

  const isConfigurationValid =
    !loadingProducts &&
    !loadingDetails &&
    !productError &&
    !detailsError &&
    Boolean(selectedSlug) &&
    selectedProduct?.slug === selectedSlug &&
    (!requestedSlug || requestedSlug === selectedSlug) &&
    validationErrors.length === 0;

  function reloadDetails() {
    if (!selectedSlug) {
      setProductReload((previous) => previous + 1);
      return;
    }

    setDetailsReload((previous) => previous + 1);
  }

  return {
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
    dismissRestoreMessage: () =>
      setRestoreMessage(null),

    selectProduct,
    selectSize,
    toggleOption,

    reloadProducts: () =>
      setProductReload((previous) => previous + 1),

    reloadDetails,
  };
}