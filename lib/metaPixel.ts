/** Client-side Meta Pixel (fbq) helpers. No-ops when pixel is not loaded. */

export type MetaContentPayload = {
  content_ids: string[];
  content_type: "product";
  value: number;
  currency: "UAH";
};

export type MetaCheckoutPayload = {
  value: number;
  currency: "UAH";
  num_items: number;
  content_ids?: string[];
  content_type?: "product";
};

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

function fbq(...args: unknown[]) {
  if (typeof window === "undefined") return;
  if (typeof window.fbq !== "function") return;
  window.fbq(...args);
}

function money(value: number): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100) / 100;
}

export function trackMetaPageView() {
  fbq("track", "PageView");
}

export function trackMetaViewContent(input: {
  productId: string;
  value: number;
}) {
  const payload: MetaContentPayload = {
    content_ids: [String(input.productId)],
    content_type: "product",
    value: money(input.value),
    currency: "UAH",
  };
  fbq("track", "ViewContent", payload);
}

export function trackMetaAddToCart(input: {
  productId: string;
  value: number;
}) {
  const payload: MetaContentPayload = {
    content_ids: [String(input.productId)],
    content_type: "product",
    value: money(input.value),
    currency: "UAH",
  };
  fbq("track", "AddToCart", payload);
}

export function trackMetaInitiateCheckout(input: {
  value: number;
  numItems: number;
  contentIds?: string[];
}) {
  const payload: MetaCheckoutPayload = {
    value: money(input.value),
    currency: "UAH",
    num_items: Math.max(0, Math.round(input.numItems) || 0),
  };
  if (input.contentIds?.length) {
    payload.content_ids = input.contentIds.map(String);
    payload.content_type = "product";
  }
  fbq("track", "InitiateCheckout", payload);
}

export function trackMetaPurchase(input: {
  orderId: string;
  value: number;
  contentIds: string[];
}) {
  if (typeof window === "undefined") return;
  const key = `meta_purchase_${input.orderId}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    /* private mode — still fire once this session via in-memory */
  }
  fbq("track", "Purchase", {
    value: money(input.value),
    currency: "UAH",
    content_ids: input.contentIds.map(String),
    content_type: "product",
  });
}
