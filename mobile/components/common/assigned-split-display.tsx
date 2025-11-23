import { useTheme } from "@/theme/theme-provider";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface AssignedSplitDisplayProps {
	assignedValue: number;
	maxValue: number;
	unit: string;
	valueLabel?: string;
}

export default function AssignedSplitDisplay({ assignedValue, maxValue, unit, valueLabel = "Przypisano:" }: AssignedSplitDisplayProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const isOverLimit = assignedValue > maxValue;
	const isComplete = Math.abs(assignedValue - maxValue) < 0.01;

	const getBorderColor = () => {
		if (isOverLimit) return colors.error;
		if (isComplete) return colors.success;
		return colors.warning;
	};

	const getValueColor = () => {
		if (isOverLimit) return colors.error;
		if (isComplete) return colors.success;
		return colors.warning;
	};

	const getBackgroundColor = () => {
		if (isOverLimit) return colors.error + "10";
		if (isComplete) return colors.success + "10";
		return colors.warning + "10";
	};

	const getMessage = () => {
		if (isOverLimit) {
			return `Suma musi wynosić dokładnie 100${unit}.\nPrzekroczono limit o ${(assignedValue - maxValue).toLocaleString("pl-PL", {
				minimumFractionDigits: 2,
				maximumFractionDigits: 2,
			})}${unit}.`;
		}
		if (isComplete) {
			return "Podział kompletny";
		}
		return `Suma musi wynosić dokładnie 100${unit}.\nPozostało jeszcze ${(maxValue - assignedValue).toLocaleString("pl-PL", {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		})}${unit} do przypisania.`;
	};

	return (
		<View
			style={[
				styles.container,
				{
					borderColor: getBorderColor(),
					backgroundColor: getBackgroundColor(),
				},
			]}
		>
			<View style={styles.row}>
				<Text style={styles.label}>{valueLabel}</Text>
				<Text
					style={[
						styles.value,
						{
							color: getValueColor(),
						},
					]}
				>
					{assignedValue.toLocaleString("pl-PL", {
						minimumFractionDigits: 2,
						maximumFractionDigits: 2,
					})}
					{" " + unit}
				</Text>
			</View>
			<Text
				style={[
					styles.message,
					{
						color: getValueColor(),
					},
				]}
			>
				{getMessage()}
			</Text>
		</View>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			borderRadius: 8,
			padding: 16,
			marginTop: 16,
			borderWidth: 2,
		},
		row: {
			flexDirection: "row",
			gap: 8,
			justifyContent: "center",
			alignItems: "center",
		},
		label: {
			fontSize: 16,
			fontWeight: "500",
			color: colors.textSecondary,
		},
		value: {
			fontSize: 18,
			fontWeight: "700",
		},
		message: {
			fontSize: 12,
			marginTop: 8,
			fontWeight: "500",
			textAlign: "center",
		},
	});
