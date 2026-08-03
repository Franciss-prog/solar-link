const phpFormatter = new Intl.NumberFormat('en-PH', {
	style: 'currency',
	currency: 'PHP',
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
});

/**
 * @param {number | string} value
 */
export function formatPhp(value) {
	const amount = Number(value);
	return phpFormatter.format(Number.isFinite(amount) ? amount : 0);
}
