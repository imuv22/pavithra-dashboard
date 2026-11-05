export const MTO_STATUSES = [
  { value: "NEW ORDER PLACED",      label: "New Order Placed" },
  { value: "PROCESSING",            label: "Processing" },
  { value: "50% ADVANCE PAID",      label: "50% Advance Paid" },
  { value: "PRODUCT READY",         label: "Product Ready" },
  { value: "FULL PAYMENT RECEIVED", label: "Full Payment Received" },
  { value: "OUT FOR DELIVERY",      label: "Out for Delivery" },
  { value: "DELIVERED",             label: "Delivered" },
  { value: "CANCELLED",             label: "Cancelled" },
];

// old values already saved in your DB, mapped to the closest new status
// (PROCESSING is now a real made-to-order status, so it is no longer mapped)
const LEGACY = {
  NEW: "NEW ORDER PLACED",
  CONFIRMED: "50% ADVANCE PAID",
  "READY TO SHIP": "PRODUCT READY",
  SHIPPED: "OUT FOR DELIVERY",
};

// works with an order or a single product: reads the last entry of the status array
export const currentStatus = (order) => {
  const raw = Array.isArray(order?.status) ? order.status.at(-1)?.name : order?.status;
  return LEGACY[raw] || raw;
};

export const getStatusMeta = (name) =>
  MTO_STATUSES.find((s) => s.value === name) || { label: name || "-" };

export const isMadeToOrder = (order) => order?.orderType === "Made to orders";