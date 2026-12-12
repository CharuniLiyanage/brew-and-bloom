
import { useEffect, useState } from "react";
import menuService from "../services/menuService";

export default function useMenu() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [customizableIds, setCustomizableIds] =
    useState(new Set());

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    const loadMenu = async () => {
      setLoading(true);
      setError("");

      try {
        const config = {
          signal: controller.signal,
        };

        const [
          categoryData,
          productData,
          customizableData,
        ] = await Promise.all([
          menuService.getCategories(config),
          menuService.getProducts(
            { availableOnly: false },
            config
          ),
          menuService.getCustomizableProducts(config),
        ]);

        if (
          !Array.isArray(categoryData) ||
          !Array.isArray(productData) ||
          !Array.isArray(customizableData)
        ) {
          throw new Error("Invalid menu response.");
        }

        if (!active) return;

        const sortedCategories = [...categoryData]
          .filter((category) => category.active !== false)
          .sort(
            (a, b) =>
              (a.displayOrder ?? 0) -
                (b.displayOrder ?? 0) ||
              a.name.localeCompare(b.name)
          );

        setCategories(sortedCategories);

        setProducts(
          productData.filter(
            (product) => product.active !== false
          )
        );

        setCustomizableIds(
          new Set(
            customizableData.map((product) => product.id)
          )
        );
      } catch (err) {
        if (!active || controller.signal.aborted) {
          return;
        }

        setError(
          err.response?.data?.message ||
            "Unable to load our menu. Please try again."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadMenu();

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshKey]);

  const refresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return {
    categories,
    products,
    customizableIds,
    loading,
    error,
    refresh,
  };
}
