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

export const distributePercentagesIdeally = (data: { [id: string]: number }): { [id: string]: number } => {
	const entries = Object.entries(data);
	if (entries.length === 0) return {};

	const rawValues = entries.map(([id, val]) => {
		const raw = val / 100;
		return {
			id,
			raw,
			floored: Math.floor(raw * 100) / 100,
			remainder: raw - Math.floor(raw * 100) / 100,
		};
	});

	const currentSum = rawValues.reduce((sum, item) => sum + item.floored, 0);

	let missing = Math.round((1.0 - currentSum) * 100);

	rawValues.sort((a, b) => b.remainder - a.remainder);

	const result: { [id: string]: number } = {};

	rawValues.forEach((item) => {
		result[item.id] = item.floored;
	});

	for (let i = 0; i < missing; i++) {
		const index = i % rawValues.length;
		const item = rawValues[index];
		result[item.id] = parseFloat((result[item.id] + 0.01).toFixed(2));
	}

	return result;
};

export const recoverPrecisePercentages = (data: { [id: string]: number }): { [id: string]: number } => {
	const entries = Object.entries(data);
	const count = entries.length;
	if (count === 0) return {};

	const rawShare = 100 / count;
	const baseValue = Math.floor(rawShare * 100) / 100;

	const idealValues: number[] = [];
	for (let i = 0; i < count; i++) idealValues.push(baseValue);

	let currentSum = idealValues.reduce((a, b) => a + b, 0);
	let missing = Math.round((100 - currentSum) * 100);

	for (let i = 0; i < missing; i++) {
		idealValues[i] = parseFloat((idealValues[i] + 0.01).toFixed(2));
	}

	const sortedEntries = [...entries].sort((a, b) => b[1] - a[1]);
	const sortedIdeal = [...idealValues].sort((a, b) => b - a);

	const isCloseEnough = sortedEntries.every((entry, index) => {
		const diff = Math.abs(entry[1] - sortedIdeal[index]);
		return diff < 1.5;
	});

	if (!isCloseEnough) {
		return data;
	}

	const result: { [id: string]: number } = {};
	sortedEntries.forEach((entry, index) => {
		result[entry[0]] = sortedIdeal[index];
	});

	return result;
};
