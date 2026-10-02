export const MTO_STATUSES = [
  { value: "NEW ORDER PLACED",      label: "New Order Placed",      bg: "#4A4C561A", color: "#4A4C56" },
  { value: "50% ADVANCE PAID",      label: "50% Advance Paid",      bg: "#FFF4E5",   color: "#E87819" },
  { value: "PRODUCT READY",         label: "Product Ready",         bg: "#EDDF181A", color: "#B8A800" },
  { value: "FULL PAYMENT RECEIVED", label: "Full Payment Received", bg: "#E7F8EE",   color: "#1E9E5A" },
  { value: "OUT FOR DELIVERY",      label: "Out for Delivery",      bg: "#EAF8FF",   color: "#2BB2FE" },
  { value: "DELIVERED",             label: "Delivered",             bg: "#E7F8EE",   color: "#12805C" },
  { value: "CANCELLED",             label: "Cancelled",             bg: "#F439391A", color: "#F43939" },
];

// old values already saved in your DB, mapped to the closest new status
const LEGACY = {
  NEW: "NEW ORDER PLACED",
  PROCESSING: "NEW ORDER PLACED",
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
  MTO_STATUSES.find((s) => s.value === name) || { label: name || "-", bg: "#EAF8FF", color: "#3250FF" };

export const isMadeToOrder = (order) => order?.orderType === "Made to orders";