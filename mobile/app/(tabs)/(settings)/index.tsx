import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { User, LogOut, Info } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";
import ThemeSelectView from "@/components/views/theme-select-view";
import { useAuth } from "@/auth/auth-provider";

export default function Settings() {
	const router = useRouter();
	const { colors } = useTheme();
	const styles = makeStyles(colors);
	const { logOutAuth } = useAuth();

	const userName = "Jan Kowalski";
	const userEmail = "jan.kowalski@example.com";

	const handleLogout = () => {
		Alert.alert(
			"Wylogowanie",
			"Czy na pewno chcesz się wylogować?",
			[
				{
					text: "Anuluj",
					style: "cancel",
				},
				{
					text: "Wyloguj",
					style: "destructive",
					onPress: () => {
						logOutAuth();
						router.replace("/login");
					},
				},
			],
			{ cancelable: true }
		);
	};

	const handleAbout = () => {
		Alert.alert("O aplikacji", "Split Receipt v1.0.0\n\nAplikacja do zarządzania grupowymi wydatkami.", [{ text: "OK" }]);
	};

	return (
		<ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
			<View style={[styles.header, { borderBottomColor: colors.border }]}>
				<Text style={[styles.title]}>Ustawienia</Text>
				<Text style={[styles.subtitle]}>Zarządzaj swoim kontem i preferencjami</Text>
			</View>

			<View style={[styles.section, { borderBottomColor: colors.border }]}>
				<View style={styles.userInfo}>
					<View style={[styles.avatar, { backgroundColor: colors.primary }]}>
						<User color="#FFFFFF" size={24} />
					</View>
					<View>
						<Text style={[styles.userName, { color: colors.text }]}>{userName}</Text>
						<Text style={[styles.userEmail, { color: colors.textSecondary }]}>{userEmail}</Text>
					</View>
				</View>
			</View>

			<View
				style={[
					styles.section,
					{ borderBottomColor: colors.border, flex: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
				]}
			>
				<Text style={[styles.sectionTitle, { color: colors.text }]}>Motyw</Text>
				<ThemeSelectView />
			</View>

			<View style={[styles.section, { borderBottomColor: colors.border }]}>
				<TouchableOpacity onPress={handleAbout} style={styles.option}>
					<View style={styles.optionLeft}>
						<View style={[styles.optionIcon, { backgroundColor: colors.background }]}>
							<Info size={20} color={colors.primary} />
						</View>
						<Text style={[styles.optionText, { color: colors.text }]}>O aplikacji</Text>
					</View>
				</TouchableOpacity>

				<TouchableOpacity onPress={handleLogout} style={styles.option}>
					<View style={styles.optionLeft}>
						<View style={[styles.optionIcon, { backgroundColor: colors.background }]}>
							<LogOut size={20} color={colors.error} />
						</View>
						<Text style={[styles.optionText, { color: colors.error }]}>Wyloguj się</Text>
					</View>
				</TouchableOpacity>
			</View>

			<Text style={[styles.versionText, { color: colors.textSecondary }]}>Wersja 1.0.0</Text>
		</ScrollView>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
		},
		header: {
			paddingHorizontal: 20,
			paddingTop: 24,
			paddingBottom: 16,
			borderBottomWidth: 1,
		},
		title: {
			fontSize: 28,
			fontWeight: "bold",
			marginBottom: 4,
			color: colors.primary,
		},
		subtitle: {
			fontSize: 16,
			color: colors.secondary,
		},
		section: {
			paddingHorizontal: 20,
			paddingVertical: 16,
			borderBottomWidth: 1,
		},
		sectionTitle: {
			fontSize: 18,
			fontWeight: "600",
		},
		userInfo: {
			flexDirection: "row",
			alignItems: "center",
			gap: 12,
		},
		avatar: {
			width: 48,
			height: 48,
			borderRadius: 24,
			alignItems: "center",
			justifyContent: "center",
		},
		userName: {
			fontSize: 18,
			fontWeight: "600",
		},
		userEmail: {
			fontSize: 14,
		},
		option: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			paddingVertical: 12,
		},
		optionLeft: {
			flexDirection: "row",
			alignItems: "center",
			gap: 12,
		},
		optionIcon: {
			width: 36,
			height: 36,
			borderRadius: 18,
			alignItems: "center",
			justifyContent: "center",
		},
		optionText: {
			fontSize: 16,
			fontWeight: "500",
		},
		versionText: {
			textAlign: "center",
			marginTop: 32,
			marginBottom: 16,
			fontSize: 14,
		},
		card: {
			backgroundColor: "#FFFFFF",
			borderRadius: 12,
			padding: 16,
			borderWidth: 1,
			borderColor: "#E5E7EB",
		},
		profileContainer: {
			flexDirection: "row",
			alignItems: "center",
			gap: 16,
		},
		profileInfo: {
			flex: 1,
		},
		profileName: {
			fontSize: 18,
			fontWeight: "600",
			color: "#111827",
			marginBottom: 4,
		},
		profileEmail: {
			fontSize: 14,
			color: "#6B7280",
		},
		settingItem: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			paddingVertical: 4,
		},
		settingLeft: {
			flexDirection: "row",
			alignItems: "center",
			gap: 12,
			flex: 1,
		},
		settingLabel: {
			fontSize: 16,
			color: "#111827",
		},
		separator: {
			height: 1,
			backgroundColor: "#E5E7EB",
			marginVertical: 24,
		},
		logoutButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 12,
			backgroundColor: "#FFFFFF",
			paddingVertical: 16,
			borderRadius: 12,
			borderWidth: 1,
			borderColor: "#FEE2E2",
			marginBottom: 24,
		},
		logoutText: {
			fontSize: 16,
			fontWeight: "600",
			color: "#EF4444",
		},
	});
