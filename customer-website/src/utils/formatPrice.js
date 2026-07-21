/**
 * Formats a price as Indian Rupees, omitting decimals when the price is
 * a whole number — matches how prices are conventionally written on a
 * menu board ("₹249" rather than "₹249.00").
 */
export function formatPrice(price) {
  const value = Number(price);
  const hasFraction = value % 1 !== 0;
  return `₹${hasFraction ? value.toFixed(2) : value}`;
}
