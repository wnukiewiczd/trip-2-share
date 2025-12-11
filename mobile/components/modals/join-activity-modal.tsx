import { useTheme } from "@/theme/theme-provider";
import { Link, XCircle } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

interface JoinActivityModalProps {
	visible: boolean;
	onClose: () => void;
	onJoin: (link: string) => void;
	isLoading: boolean;
	error: string | null;
}

export default function JoinActivityModal({ visible, onClose, onJoin, isLoading, error }: JoinActivityModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [link, setLink] = useState("");

	const handleJoinPress = () => {
		if (link.trim()) {
			onJoin(link.trim());
		}
	};

	return (
		<Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
			<View style={styles.overlay}>
				<View style={styles.modalContainer}>
					<View style={styles.iconContainer}>
						<Link size={48} color={colors.primary} />
					</View>

					<Text style={styles.title}>Dołącz do aktywności</Text>
					<Text style={styles.message}>Wklej pełny link do aktywności udostępniony przez innego użytkownika.</Text>

					<TextInput
						style={styles.linkInput}
						placeholder="Wklej link udostępniania..."
						placeholderTextColor={colors.secondary}
						value={link}
						onChangeText={setLink}
						editable={!isLoading}
					/>

					{error && (
						<View style={styles.errorContainer}>
							<XCircle color={colors.danger} size={16} />
							<Text style={styles.errorText}>{error}</Text>
						</View>
					)}

					<View style={styles.buttonContainer}>
						<TouchableOpacity style={styles.cancelButton} onPress={onClose} activeOpacity={0.8} disabled={isLoading}>
							<Text style={styles.cancelButtonText}>Anuluj</Text>
						</TouchableOpacity>

						<TouchableOpacity
							style={[styles.confirmButton, { opacity: link.trim() && !isLoading ? 1 : 0.5 }]}
							onPress={handleJoinPress}
							activeOpacity={0.8}
							disabled={!link.trim() || isLoading}
						>
							{isLoading ? (
								<ActivityIndicator color={colors.onPrimary} size="small" />
							) : (
								<Text style={styles.confirmButtonText}>Dołącz</Text>
							)}
						</TouchableOpacity>
					</View>
				</View>
			</View>
		</Modal>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		overlay: {
			flex: 1,
			backgroundColor: "rgba(0, 0, 0, 0.6)",
			justifyContent: "center",
			alignItems: "center",
			padding: 24,
		},
		modalContainer: {
			backgroundColor: colors.background,
			borderRadius: 16,
			padding: 24,
			width: "100%",
			maxWidth: 400,
			alignItems: "center",
		},
		iconContainer: {
			marginBottom: 16,
		},
		title: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 8,
			textAlign: "center",
		},
		message: {
			fontSize: 14,
			color: colors.secondary,
			textAlign: "center",
			marginBottom: 24,
		},
		linkInput: {
			width: "100%",
			paddingVertical: 12,
			paddingHorizontal: 16,
			fontSize: 14,
			color: colors.text,
			backgroundColor: colors.surface,
			borderRadius: 8,
			borderWidth: 1,
			borderColor: colors.border,
			marginBottom: 16,
		},
		errorContainer: {
			flexDirection: "row",
			alignItems: "center",
			backgroundColor: colors.dangerLight,
			padding: 8,
			borderRadius: 8,
			marginBottom: 16,
			width: "100%",
			gap: 8,
		},
		errorText: {
			fontSize: 12,
			color: colors.danger,
			flexShrink: 1,
		},
		buttonContainer: {
			flexDirection: "row",
			gap: 12,
			width: "100%",
		},
		cancelButton: {
			flex: 1,
			paddingVertical: 12,
			borderRadius: 8,
			alignItems: "center",
			backgroundColor: colors.background,
			borderWidth: 1,
			borderColor: colors.border,
		},
		cancelButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		confirmButton: {
			flex: 1,
			paddingVertical: 12,
			borderRadius: 8,
			alignItems: "center",
			backgroundColor: colors.primary,
			justifyContent: "center",
		},
		confirmButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
	});
