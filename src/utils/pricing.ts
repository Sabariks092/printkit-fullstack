import type { Product } from "@/data/products";

export type ProductSelections = Record<string, string | number | undefined>;

export interface PricingResult {
  price: number | null;
  priceType?: "fixed" | "starting" | "per-unit" | "custom-area" | "quote";
  formattedPrice: string;
  unitRate?: number;
  totalAreaSqFt?: number;
}

/**
 * Calculates dynamic price for a given product and user selection configuration.
 */
export function calculateProductPrice(
  product: Product,
  selections: Record<string, unknown>
): PricingResult {
  if (product.type === "contact" || !product.pricing || product.pricing.length === 0) {
    return {
      price: null,
      priceType: "quote",
      formattedPrice: "Get Quote",
    };
  }

  // Special Case 1: Custom Dimension (Flex Banners / Card Type 4)
  if (product.id === "flex-banners" || product.cardType === 4) {
    const flexType = String(selections.type ?? "Normal Flex");
    const matchedPricing = product.pricing.find(
      (p) => p.selections.type === flexType
    );
    const sqFtRate = matchedPricing?.price || product.pricing[0]?.price || 40;

    const widthFt = parseFloat(String(selections.widthFt ?? "0")) || 0;
    const heightFt = parseFloat(String(selections.heightFt ?? "0")) || 0;
    const areaSqFt = widthFt * heightFt;

    if (areaSqFt > 0) {
      const totalPrice = Math.round(areaSqFt * sqFtRate);
      return {
        price: totalPrice,
        priceType: "custom-area",
        formattedPrice: `₹${totalPrice.toLocaleString("en-IN")}`,
        unitRate: sqFtRate,
        totalAreaSqFt: areaSqFt,
      };
    }
    return {
      price: sqFtRate,
      priceType: "per-unit",
      formattedPrice: `₹${sqFtRate}/sq.ft`,
      unitRate: sqFtRate,
      totalAreaSqFt: 0,
    };
  }

  // Special Case 2: Per-Unit Custom Quantity (LED Signage, Photo Frames, Roll-up Standee / Card Type 3)
  if (
    product.id === "led-clip-on-signage" ||
    product.id === "photo-frames" ||
    product.id === "roll-up-standee" ||
    product.cardType === 3
  ) {
    const matchedPricing = product.pricing.find((p) => {
      return Object.entries(p.selections).every(([key, val]) => {
        if (key === "quantity") return true;
        return String(selections[key] ?? "") === val;
      });
    });

    const unitPrice = matchedPricing?.price || product.pricing[0]?.price || 0;
    const qty = parseInt(String(selections.quantity ?? "1"), 10) || 1;
    const totalPrice = Math.round(unitPrice * qty);

    return {
      price: totalPrice,
      priceType: "per-unit",
      formattedPrice: `₹${totalPrice.toLocaleString("en-IN")}`,
      unitRate: unitPrice,
    };
  }

  // Standard Configurable Lookup
  const exactMatch = product.pricing.find((p) => {
    return Object.entries(p.selections).every(([key, val]) => {
      if (!(key in selections)) return true;
      return String(selections[key] ?? "") === val;
    });
  });

  if (exactMatch && exactMatch.price !== undefined) {
    let finalPrice = exactMatch.price;

    if (
      selections.quantity &&
      String(selections.quantity) === "Custom" &&
      selections.customQuantity
    ) {
      const customQty = parseInt(String(selections.customQuantity), 10) || 1;
      const baseQtyOption = product.attributes.find((a) => a.key === "quantity")
        ?.options?.[0];
      const baseQtyNum = parseInt(baseQtyOption || "100", 10) || 100;
      const perUnitPrice = finalPrice / baseQtyNum;
      finalPrice = Math.round(perUnitPrice * customQty);
    } else if (exactMatch.priceType === "per-unit" && selections.quantity) {
      const qtyNum = parseInt(String(selections.quantity), 10) || 1;
      finalPrice = Math.round(exactMatch.price * qtyNum);
    }

    return {
      price: finalPrice,
      priceType: exactMatch.priceType || "fixed",
      formattedPrice: `₹${finalPrice.toLocaleString("en-IN")}`,
    };
  }

  const fallback = product.pricing[0];
  const fallbackPrice = fallback?.price || 0;

  return {
    price: fallbackPrice,
    priceType: fallback?.priceType || "starting",
    formattedPrice: fallbackPrice
      ? `₹${fallbackPrice.toLocaleString("en-IN")}`
      : "Contact for Price",
  };
}

/**
 * Returns default selection map for a product based on its attributes
 */
export function getDefaultSelections(product: Product): ProductSelections {
  const defaults: ProductSelections = {};

  if (product.id === "flex-banners" || product.cardType === 4) {
    defaults.type =
      product.attributes?.find((a) => a.key === "type")?.options?.[0] ||
      "Normal Flex";
    defaults.widthFt = "4";
    defaults.heightFt = "2";
    return defaults;
  }

  if (
    product.id === "led-clip-on-signage" ||
    product.id === "photo-frames" ||
    product.cardType === 3
  ) {
    defaults.quantity = "1";
  }

  if (product.id === "roll-up-standee") {
    defaults.quantity = 1;
  }

  product.attributes?.forEach((attr) => {
    if (attr.options && attr.options.length > 0) {
      defaults[attr.key] = attr.options[0];
    } else if (attr.type === "number") {
      defaults[attr.key] = 1;
    } else if (attr.key === "quantity" && attr.type === "text") {
      defaults[attr.key] = "1";
    }
  });

  return defaults;
}
