/**
 * Formats a numeric value for display with consistent formatting.
 * - Always shows 2 decimal places
 * - Uses comma as decimal separator
 *
 * @param value - The value to format (can be string or number)
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted string with comma as decimal separator
 */
export function formatNumber(value: string | number | null | undefined, decimals: number = 2): string {
	if (value === null || value === undefined || value === "") {
		return "0,00";
	}

	const numericValue = typeof value === "string" ? parseFloat(value) : value;

	if (isNaN(numericValue)) {
		return "0,00";
	}

	return numericValue.toFixed(decimals).replace(".", ",");
}

/**
 * Formats a currency value for display.
 * - Always shows 2 decimal places
 * - Uses comma as decimal separator
 * - Optionally adds currency suffix
 *
 * @param value - The value to format (can be string or number)
 * @param currency - Optional currency symbol/code to append (e.g., "zł", "PLN")
 * @returns Formatted currency string
 */
export function formatCurrency(value: string | number | null | undefined, currency?: string): string {
	const formatted = formatNumber(value, 2);
	return currency ? `${formatted} ${currency}` : formatted;
}

/**
 * Formats a percentage value for display.
 * - Always shows specified decimal places
 * - Uses comma as decimal separator
 * - Adds % suffix
 *
 * @param value - The value to format (can be string or number)
 * @param decimals - Number of decimal places (default: 0)
 * @returns Formatted percentage string
 */
export function formatPercent(value: string | number | null | undefined, decimals: number = 0): string {
	return `${formatNumber((typeof value === "number" ? value : parseFloat(value || "0")) * 100, decimals)}%`;
}
