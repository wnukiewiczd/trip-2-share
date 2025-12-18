import { useTheme } from "@/theme/theme-provider";
import { X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

interface MemberModalProps {
	visible: boolean;
	onClose: () => void;
	onSave: (name: string) => void | Promise<void>;
	title?: string;
	initialName?: string;
}

export default function MemberModal({ visible, onClose, onSave, title = "Dodaj uczestnika", initialName = "" }: MemberModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [name, setName] = useState(initialName);

	useEffect(() => {
		if (visible) {
			setName(initialName);
		}
	}, [visible, initialName]);

	const handleSave = () => {
		if (name.trim()) {
			onSave(name.trim());
			handleClose();
		}
	};

	const handleClose = () => {
		setName("");
		onClose();
	};

	return (
		<Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
			<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.overlay}>
				<View style={styles.modalContainer}>
					<View style={styles.header}>
						<Text style={styles.title}>{title}</Text>
						<TouchableOpacity onPress={handleClose}>
							<X color={colors.text} size={24} />
						</TouchableOpacity>
					</View>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Nazwa uczestnika</Text>
						<TextInput
							style={styles.input}
							value={name}
							onChangeText={setName}
							placeholder="Nazwa uczestnika"
							placeholderTextColor={colors.placeholder}
						/>
					</View>

					<TouchableOpacity
						style={[styles.saveButton, !name.trim() && styles.saveButtonDisabled]}
						onPress={handleSave}
						disabled={!name.trim()}
					>
						<Text style={styles.saveButtonText}>Zapisz</Text>
					</TouchableOpacity>
				</View>
			</KeyboardAvoidingView>
		</Modal>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		overlay: {
			flex: 1,
			backgroundColor: "rgba(0, 0, 0, 0.5)",
			justifyContent: "flex-end",
		},
		modalContainer: {
			backgroundColor: colors.background,
			borderTopLeftRadius: 20,
			borderTopRightRadius: 20,
			padding: 24,
			maxHeight: "80%",
		},
		header: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 24,
		},
		title: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
		},
		inputGroup: {
			marginBottom: 16,
		},
		label: {
			fontSize: 14,
			fontWeight: "500",
			color: colors.text,
			marginBottom: 8,
		},
		input: {
			height: 48,
			borderWidth: 1,
			borderColor: colors.border,
			borderRadius: 8,
			paddingHorizontal: 16,
			fontSize: 16,
			color: colors.text,
			backgroundColor: colors.background,
		},
		saveButton: {
			height: 48,
			backgroundColor: colors.primary,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
			marginTop: 8,
		},
		saveButtonDisabled: {
			backgroundColor: colors.disabled,
		},
		saveButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
	});
