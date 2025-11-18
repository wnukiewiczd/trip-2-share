import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useTheme } from "@/theme/theme-provider";

export default function ActivitySummaryView() {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const totalSpent = 20;
	const yourTotalShare = 100;
	const youPaid = 10;
	const balance = youPaid - yourTotalShare;

	const getBalanceColor = () => {
		if (balance > 0) return "#10B981";
		if (balance < 0) return "#EF4444";
		return "#6B7280";
	};

	return (
		<View style={styles.summaryCard}>
			<Text style={styles.summaryTitle}>Podsumowanie</Text>

			<View style={styles.summaryGrid}>
				<View style={styles.summaryItem}>
					<Text style={styles.summaryLabel}>Suma wydatków</Text>
					<Text style={styles.summaryValue}>{totalSpent}</Text>
				</View>

				<View style={styles.summaryItem}>
					<Text style={styles.summaryLabel}>Twój udział</Text>
					<Text style={styles.summaryValue}>{yourTotalShare}</Text>
				</View>

				<View style={styles.summaryItem}>
					<Text style={styles.summaryLabel}>Zapłaciłeś</Text>
					<Text style={styles.summaryValue}>{youPaid}</Text>
				</View>

				<View style={styles.summaryItem}>
					<Text style={styles.summaryLabel}>Twoje saldo</Text>
					<Text style={[styles.summaryBalance, { color: getBalanceColor() }]}>
						{balance > 0 && "+"}
						{balance}
					</Text>
				</View>
			</View>
		</View>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		summaryCard: {
			backgroundColor: colors.background,
			borderRadius: 16,
			padding: 20,
			marginBottom: 24,
			borderWidth: 1,
			borderColor: colors.border,
		},
		summaryTitle: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 16,
		},
		summaryGrid: {
			flexDirection: "row",
			flexWrap: "wrap",
			gap: 16,
		},
		summaryItem: {
			width: "47%",
		},
		summaryLabel: {
			fontSize: 12,
			color: colors.secondary,
			marginBottom: 4,
		},
		summaryValue: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		summaryBalance: {
			fontSize: 20,
			fontWeight: "700",
		},
	});
