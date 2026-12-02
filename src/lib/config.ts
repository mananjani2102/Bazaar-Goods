export const APP_TIMEZONE = process.env.APP_TIMEZONE || 'Asia/Kolkata';

export const RETURN_WINDOW_DAYS = 7;

export const FREE_SHIPPING_THRESHOLD = 999;

export const FLAT_SHIPPING_FEE = 49;

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric price in Indian Rupees matching data/product.json.
 */
export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

/**
 * Calculates the Cash on Delivery shipping fee from a server-computed subtotal.
 */
export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) {
    return 0;
  }
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
}
