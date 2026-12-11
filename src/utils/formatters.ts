/**
 * Formats a numeric price in Colombian Pesos (COP) with no decimal places.
 */
export function formatCOP(amount: number): string {
	return new Intl.NumberFormat("es-CO", {
		style: "currency",
		currency: "COP",
		maximumFractionDigits: 0
	}).format(amount);
}
