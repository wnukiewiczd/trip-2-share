import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from "react-native";
import { useRouter } from "expo-router";
import { User, Moon, Sun, LogOut, Info, ChevronRight } from "lucide-react-native";

export default function Settings() {
	const router = useRouter();
	const [isDarkMode, setIsDarkMode] = React.useState(false);

	// Mock user data - w prawdziwej aplikacji pobrane z contextu/store
	const userName = "Jan Kowalski";
	const userEmail = "jan.kowalski@example.com";

	const handleToggleTheme = () => {
		setIsDarkMode(!isDarkMode);
		// Tutaj dodaj logikę zmiany motywu w całej aplikacji
	};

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
						// Tutaj dodaj logikę wylogowania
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
		<View style={styles.container}>
			{/* Header */}
			<View style={styles.header}>
				<Text style={styles.title}>Ustawienia</Text>
				<Text style={styles.subtitle}>Zarządzaj swoim kontem i preferencjami</Text>
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				{/* User Profile Section */}
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Profil użytkownika</Text>

					<View style={styles.card}>
						<View style={styles.profileContainer}>
							<View style={styles.avatar}>
								<User color="#FFFFFF" size={32} />
							</View>
							<View style={styles.profileInfo}>
								<Text style={styles.profileName}>{userName}</Text>
								<Text style={styles.profileEmail}>{userEmail}</Text>
							</View>
						</View>
					</View>
				</View>

				{/* Appearance Section */}
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Wygląd</Text>

					<View style={styles.card}>
						<View style={styles.settingItem}>
							<View style={styles.settingLeft}>
								{isDarkMode ? <Moon color="#6B7280" size={20} /> : <Sun color="#6B7280" size={20} />}
								<Text style={styles.settingLabel}>Tryb ciemny</Text>
							</View>
							<Switch
								value={isDarkMode}
								onValueChange={handleToggleTheme}
								trackColor={{ false: "#D1D5DB", true: "#86EFAC" }}
								thumbColor={isDarkMode ? "#10B981" : "#F3F4F6"}
							/>
						</View>
					</View>
				</View>

				{/* App Info Section */}
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Informacje</Text>

					<View style={styles.card}>
						<TouchableOpacity style={styles.settingItem} onPress={handleAbout} activeOpacity={0.7}>
							<View style={styles.settingLeft}>
								<Info color="#6B7280" size={20} />
								<Text style={styles.settingLabel}>O aplikacji</Text>
							</View>
							<ChevronRight color="#9CA3AF" size={20} />
						</TouchableOpacity>
					</View>
				</View>

				{/* Separator */}
				<View style={styles.separator} />

				{/* Logout Button */}
				<TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.7}>
					<LogOut color="#EF4444" size={20} />
					<Text style={styles.logoutText}>Wyloguj się</Text>
				</TouchableOpacity>

				{/* Version Info */}
				<Text style={styles.versionText}>Wersja 1.0.0</Text>
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#F9FAFB",
	},
	header: {
		backgroundColor: "#FFFFFF",
		paddingHorizontal: 24,
		paddingTop: 60,
		paddingBottom: 24,
		borderBottomWidth: 1,
		borderBottomColor: "#E5E7EB",
	},
	title: {
		fontSize: 32,
		fontWeight: "bold",
		color: "#111827",
		marginBottom: 4,
	},
	subtitle: {
		fontSize: 14,
		color: "#6B7280",
	},
	content: {
		flex: 1,
		padding: 16,
	},
	section: {
		marginBottom: 24,
	},
	sectionTitle: {
		fontSize: 14,
		fontWeight: "600",
		color: "#6B7280",
		textTransform: "uppercase",
		marginBottom: 12,
		paddingHorizontal: 4,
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
	avatar: {
		width: 64,
		height: 64,
		borderRadius: 32,
		backgroundColor: "#10B981",
		justifyContent: "center",
		alignItems: "center",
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
	versionText: {
		fontSize: 12,
		color: "#9CA3AF",
		textAlign: "center",
		marginBottom: 24,
	},
});
