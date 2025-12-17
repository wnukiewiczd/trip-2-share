export const handleNumericInput = (value: string): string => {
	let result = value.replace(".", ",").replace(/[^0-9,]/g, "");
	const match = result.match(/^\d*,?\d{0,2}/);
	return match ? match[0] : "";
};

export const handleIntegerInput = (value: string): string => {
	return value.replace(/[^0-9]/g, "");
};

export const parseNumberToDB = (value: string | number): number => {
	if (typeof value === "number") {
		return Math.round(value * 100) / 100;
	}
	const parsed = parseFloat(String(value).replace(",", ".")) || 0;
	return Math.round(parsed * 100) / 100;
};
