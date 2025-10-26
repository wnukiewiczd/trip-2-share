import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { Plus, Users, Calendar, ChevronRight } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";

interface Activity {
	id: string;
	name: string;
	date: string;
	participants: number;
	totalAmount: number;
	yourBalance: number;
	receiptsCount: number;
}

const mockActivities: Activity[] = [
	{
		id: "1",
		name: "Wyjazd na narty",
		date: "2025-02-15",
		participants: 5,
		totalAmount: 2850.0,
		yourBalance: 250.0,
		receiptsCount: 12,
	},
	{
		id: "2",
		name: "Wynajem mieszkania",
		date: "2025-01-01",
		participants: 3,
		totalAmount: 4500.0,
		yourBalance: -150.0,
		receiptsCount: 8,
	},
	{
		id: "3",
		name: "Urodziny Anny",
		date: "2025-01-20",
		participants: 8,
		totalAmount: 890.0,
		yourBalance: 0,
		receiptsCount: 5,
	},
	{
		id: "4",
		name: "Zakupy spożywcze",
		date: "2025-01-10",
		participants: 2,
		totalAmount: 456.5,
		yourBalance: 120.25,
		receiptsCount: 15,
	},
];

export default function Activities() {
	const router = useRouter();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("pl-PL", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("pl-PL", {
			style: "currency",
			currency: "PLN",
		}).format(amount);
	};

	const getBalanceColor = (balance: number) => {
		if (balance > 0) return "#10B981";
		if (balance < 0) return "#EF4444";
		return "#6B7280";
	};

    const renderActivity = ({ item }: { item: Activity }) => (
        <TouchableOpacity
            style={styles.activityCard}
            onPress={() => {
                router.push(`/(tabs)/(activities)/${item.id}/who-are-you`);
            }}
            activeOpacity={0.7}
        >
            <View style={styles.activityHeader}>
                <Text style={styles.activityName}>{item.name}</Text>
                <ChevronRight color={colors.primary} size={20} />
            </View>

            <View style={styles.activityInfo}>
                <View style={styles.infoRow}>
                    <Calendar color={colors.primary} size={16} />
                    <Text style={styles.infoText}>{formatDate(item.date)}</Text>
                </View>

                <View style={styles.infoRow}>
                    <Users color={colors.primary} size={16} />
                    <Text style={styles.infoText}>{item.participants} uczestników</Text>
                </View>
            </View>

            <TouchableOpacity
                style={styles.detailsButton}
                onPress={(e) => {
                    e.stopPropagation();
                    router.push(`/(tabs)/(activities)/${item.id}`);
                }}
                activeOpacity={0.8}
            >
                <Text style={styles.detailsButtonText}>Szczegóły</Text>
            </TouchableOpacity>
        </TouchableOpacity>
    );


    return (
		<View style={styles.container}>
			<View style={styles.header}>
				<View>
					<Text style={styles.title}>Aktywności</Text>
					<Text style={styles.subtitle}>Zarządzaj swoimi grupowymi wydatkami</Text>
				</View>
			</View>

			{mockActivities.length > 0 ? (
				<FlatList
					data={mockActivities}
					renderItem={renderActivity}
					keyExtractor={(item) => item.id}
					contentContainerStyle={styles.listContent}
					showsVerticalScrollIndicator={false}
				/>
			) : (
				<View style={styles.emptyState}>
					<Text style={styles.emptyTitle}>Brak aktywności</Text>
					<Text style={styles.emptyText}>Utwórz swoją pierwszą aktywność, aby zacząć zarządzać kosztami</Text>
				</View>
			)}

			<TouchableOpacity style={styles.fab} onPress={() => router.push("/(tabs)/(activities)/create")} activeOpacity={0.8}>
				<Plus color={colors.onPrimary} size={24} />
			</TouchableOpacity>
		</View>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
		header: {
			backgroundColor: colors.background,
			paddingHorizontal: 24,
			paddingTop: 60,
			paddingBottom: 24,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		title: {
			fontSize: 32,
			fontWeight: "bold",
			color: colors.primary,
			marginBottom: 4,
		},
		subtitle: {
			fontSize: 14,
			color: colors.secondary,
		},
		listContent: {
			padding: 16,
		},
		activityCard: {
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 12,
			borderWidth: 1,
			borderColor: colors.border,
		},
		activityHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 12,
		},
		activityName: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.text,
			flex: 1,
		},
		activityInfo: {
			gap: 8,
			marginBottom: 16,
		},
		infoRow: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
		},
		infoText: {
			fontSize: 14,
			color: colors.secondary,
		},
		activityFooter: {
			flexDirection: "row",
			justifyContent: "space-between",
			paddingTop: 16,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		footerLabel: {
			fontSize: 12,
			color: colors.secondary,
			marginBottom: 4,
		},
		totalAmount: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		balanceContainer: {
			alignItems: "flex-end",
		},
		balance: {
			fontSize: 16,
			fontWeight: "600",
		},
		emptyState: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
			padding: 24,
		},
		emptyTitle: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 8,
		},
		emptyText: {
			fontSize: 14,
			color: colors.secondary,
			textAlign: "center",
		},
		fab: {
			position: "absolute",
			right: 24,
			bottom: 24,
			width: 56,
			height: 56,
			borderRadius: 28,
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
			elevation: 4,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.25,
			shadowRadius: 3.84,
		},
        detailsButton: {
            width: '100%',
            paddingVertical: 14,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 12,
            backgroundColor: colors.primary,
        },
        detailsButtonText: {
            color: colors.onPrimary,
            fontSize: 16,
            fontWeight: '600',
        },

    });
