export const READY_TO_SHIP_STATUS = {
  NEW:        { label: 'New',              bg: '#FFFFFF' },
  PROCESSING: { label: 'Processing',       bg: '#FFFFFF' },
  SHIPPED:    { label: 'Out for delivery', bg: '#FFFFFF' },
  DELIVERED:  { label: 'Delivered',        bg: '#FFFFFF' },
  CANCELLED:  { label: 'Cancelled',        bg: '#FFFFFF' },
};

export const getReadyToShipMeta = (name) =>
  READY_TO_SHIP_STATUS[name] || { label: name || '-', bg: '#FFFFFF' };