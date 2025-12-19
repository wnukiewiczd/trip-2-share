import { useCurrentUser } from "@/auth/auth-provider";
import UserDetailsModal from "@/components/modals/user-details-modal";
import { useTheme } from "@/theme/theme-provider";
import { User as UserIcon } from "lucide-react-native";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function UserCardView() {
	const { colors } = useTheme();
	const styles = makeStyles(colors);
	const [isModalVisible, setIsModalVisible] = useState(false);

	const currentUser = useCurrentUser();

	return (
		<>
			<TouchableOpacity style={styles.card} onPress={() => setIsModalVisible(true)} activeOpacity={0.7}>
				<View style={styles.profileContainer}>
					<View style={[styles.avatar, { backgroundColor: colors.primary + "20" }]}>
						{currentUser?.name ? (
							<Text style={{ color: colors.primary, fontSize: 20, fontWeight: "bold" }}>{currentUser.name.charAt(0).toUpperCase()}</Text>
						) : (
							<UserIcon size={24} color={colors.primary} />
						)}
					</View>
					<View style={styles.profileInfo}>
						<Text style={styles.profileName} numberOfLines={1}>
							{currentUser?.name || "Użytkownik"}
						</Text>

						<Text style={styles.profileEmail} numberOfLines={1}>
							{currentUser?.email || "Brak danych"}
						</Text>
					</View>
				</View>
			</TouchableOpacity>

			<UserDetailsModal visible={isModalVisible} userData={currentUser ?? undefined} onClose={() => setIsModalVisible(false)} />
		</>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		card: {
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			borderWidth: 1,
			borderColor: colors.border,
			marginBottom: 24,
		},
		profileContainer: {
			flexDirection: "row",
			alignItems: "center",
			gap: 16,
		},
		avatar: {
			width: 48,
			height: 48,
			borderRadius: 24,
			alignItems: "center",
			justifyContent: "center",
		},
		profileInfo: {
			flex: 1,
			justifyContent: "center",
		},
		profileName: {
			fontSize: 18,
			fontWeight: "bold",
			color: colors.text,
			marginBottom: 4,
		},
		profileEmail: {
			fontSize: 14,
			color: colors.textSecondary,
			fontWeight: "400",
		},
	});
