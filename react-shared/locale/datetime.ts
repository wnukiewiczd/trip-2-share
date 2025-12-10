import { format, isValid, parse, parseISO } from "date-fns";
import { pl } from "date-fns/locale";

type DateInput = string | Date;

export function formatToLocalDateTime(date: DateInput): string {
	let dateObj: Date;

	if (!date) {
		return "";
	}

	if (typeof date === "string") {
		dateObj = parseISO(date);
	} else {
		dateObj = date;
	}

	if (!isValid(dateObj)) {
		return "Invalid date";
	}

	return format(dateObj, "dd.MM.yyyy HH:mm:ss", { locale: pl });
}

export function formatToLocalDate(date: DateInput): string {
	let dateObj: Date;

	if (!date) {
		return "";
	}

	if (typeof date === "string") {
		dateObj = parseISO(date);
	} else {
		dateObj = date;
	}

	if (!isValid(dateObj)) {
		return "Invalid date";
	}

	return format(dateObj, "dd.MM.yyyy", { locale: pl });
}
