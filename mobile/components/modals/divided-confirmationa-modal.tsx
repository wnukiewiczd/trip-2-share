import { useTheme } from "@/theme/theme-provider";
import { AlertTriangle } from "lucide-react-native";
import React from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

enum ModalType {
	WARNING = "warning",
	DANGER = "danger",
}

interface DividedConfirmationModalProps {
	visible: boolean;
	type?: string;
	title: string;
	message: string;
	onConfirm: () => void;
	onCancel: () => void;
	confirmText?: string;
	cancelText?: string;
}

export default function DividedConfirmationModal({
	visible,
	type = ModalType.WARNING,
	title,
	message,
	onConfirm,
	onCancel,
	confirmText = "Zatwierdź",
	cancelText = "Anuluj",
}: DividedConfirmationModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const getButtonColor = (type: string) => {
		if (type === ModalType.DANGER) {
			return colors.danger;
		} else if (type === ModalType.WARNING) {
			return colors.warning;
		}
		return colors.primary;
	};

	return (
		<Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
			<View style={styles.overlay}>
				<View style={styles.modalContainer}>
					<View style={styles.iconContainer}>
						<AlertTriangle size={48} color={getButtonColor(type)} />
					</View>

					<Text style={styles.title}>{title}</Text>
					<Text style={styles.message}>{message}</Text>

					<View style={styles.buttonContainer}>
						<TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onCancel} activeOpacity={0.8}>
							<Text style={styles.cancelButtonText}>{cancelText}</Text>
						</TouchableOpacity>

						<TouchableOpacity style={[styles.button, { backgroundColor: getButtonColor(type) }]} onPress={onConfirm} activeOpacity={0.8}>
							<Text style={styles.confirmButtonText}>{confirmText}</Text>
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
			backgroundColor: "rgba(0, 0, 0, 0.5)",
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
		buttonContainer: {
			flexDirection: "row",
			gap: 12,
			width: "100%",
		},
		button: {
			flex: 1,
			paddingVertical: 12,
			borderRadius: 8,
			alignItems: "center",
			justifyContent: "center",
		},
		cancelButton: {
			backgroundColor: colors.background,
			borderWidth: 1,
			borderColor: colors.border,
		},
		cancelButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		confirmButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
	});
