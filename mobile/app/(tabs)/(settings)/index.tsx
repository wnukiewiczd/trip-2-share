import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme/theme-provider";
import ThemeSelectView from "@/components/views/theme-select-view";
import UserCardView from "@/components/views/user-card-view";
import LogoutButton from "@/components/buttons/logout-button";

export default function Settings() {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
			<View style={styles.header}>
				<Text style={styles.title}>Ustawienia</Text>
				<Text style={styles.subtitle}>Zarządzaj swoim kontem</Text>
			</View>
			<ScrollView style={styles.scrollView}>
				<View style={styles.content}>
					<UserCardView />
					<ThemeSelectView />
					<LogoutButton />
				</View>
			</ScrollView>
		</SafeAreaView>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
		},
		scrollView: {
			flex: 1,
		},
		content: {
			padding: 20,
		},
		header: {
			paddingHorizontal: 20,
			paddingTop: 20,
			paddingBottom: 16,
			backgroundColor: colors.background,
			borderBottomWidth: 1,
			borderBottomColor: colors.border || colors.secondary + "20",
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
	});
