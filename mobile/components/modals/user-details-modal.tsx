import { useTheme } from "@/theme/theme-provider";
import { CurrentUser } from "@shared/api/types/firebase";
import { Mail, User as UserIcon, X } from "lucide-react-native";
import React from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface UserDetailsModalProps {
	visible: boolean;
	userData?: CurrentUser;
	onClose: () => void;
}

export default function UserDetailsModal({ visible, userData, onClose }: UserDetailsModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	return (
		<Modal visible={visible} transparent animationType="fade">
			<TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
				<TouchableOpacity style={styles.modalContainer} activeOpacity={1}>
					<View style={styles.header}>
						<Text style={styles.title}>Szczegóły konta</Text>
						<TouchableOpacity onPress={onClose} style={styles.closeButton}>
							<X size={24} color={colors.text} />
						</TouchableOpacity>
					</View>

					<ScrollView style={styles.content}>
						<View style={styles.avatarContainer}>
							<View style={[styles.avatar, { backgroundColor: colors.primary + "20" }]}>
								{userData?.name ? (
									<Text style={{ fontSize: 32, fontWeight: "bold", color: colors.primary }}>{userData.name.charAt(0).toUpperCase()}</Text>
								) : (
									<UserIcon size={48} color={colors.primary} />
								)}
							</View>
						</View>

						<View style={styles.infoSection}>
							<View style={styles.infoRow}>
								<View style={[styles.iconWrapper, { backgroundColor: colors.border }]}>
									<UserIcon size={20} color={colors.secondary} />
								</View>
								<View style={styles.infoContent}>
									<Text style={styles.label}>Nazwa użytkownika</Text>
									<Text style={styles.value}>{userData?.name || "Brak"}</Text>
								</View>
							</View>

							<View style={styles.infoRow}>
								<View style={[styles.iconWrapper, { backgroundColor: colors.border }]}>
									<Mail size={20} color={colors.secondary} />
								</View>
								<View style={styles.infoContent}>
									<Text style={styles.label}>Email</Text>
									<Text style={styles.value}>{userData?.email || "Brak"}</Text>
								</View>
							</View>
						</View>
					</ScrollView>
				</TouchableOpacity>
			</TouchableOpacity>
		</Modal>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		overlay: {
			flex: 1,
			backgroundColor: "rgba(0, 0, 0, 0.5)",
			justifyContent: "center",
			alignItems: "center",
			padding: 24,
		},
		modalContainer: {
			backgroundColor: colors.background,
			borderRadius: 16,
			width: "100%",
			maxWidth: 400,
			maxHeight: "80%",
		},
		header: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			padding: 20,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		title: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
		},
		closeButton: {
			padding: 4,
		},
		content: {
			padding: 20,
		},
		avatarContainer: {
			alignItems: "center",
			marginBottom: 24,
		},
		avatar: {
			width: 80,
			height: 80,
			borderRadius: 40,
			alignItems: "center",
			justifyContent: "center",
		},
		infoSection: {
			gap: 16,
		},
		infoRow: {
			flexDirection: "row",
			alignItems: "flex-start",
			gap: 12,
			paddingVertical: 8,
		},
		iconWrapper: {
			width: 40,
			height: 40,
			borderRadius: 20,
			alignItems: "center",
			justifyContent: "center",
		},
		infoContent: {
			flex: 1,
			justifyContent: "center",
			minHeight: 40,
		},
		label: {
			fontSize: 12,
			color: colors.textSecondary,
			marginBottom: 2,
		},
		value: {
			fontSize: 16,
			color: colors.text,
			fontWeight: "500",
		},
	});
