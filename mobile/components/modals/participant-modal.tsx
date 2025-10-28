import React, { useState, useEffect } from "react";
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { useTheme } from "@/theme/theme-provider";

interface ParticipantModalProps {
	visible: boolean;
	onClose: () => void;
	onSave: (name: string) => void;
	initialName?: string;
	title?: string;
}

export default function ParticipantModal({
	visible,
	onClose,
	onSave,
	initialName = "",
	title = "Dodaj uczestnika",
}: ParticipantModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);
	const [name, setName] = useState(initialName);

	useEffect(() => {
		setName(initialName);
	}, [initialName, visible]);

	const handleSave = () => {
		if (name.trim()) {
			onSave(name.trim());
			setName("");
			onClose();
		}
	};

	const handleClose = () => {
		setName("");
		onClose();
	};

	return (
		<Modal visible={visible} animationType="slide" transparent={true} onRequestClose={handleClose}>
			<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.overlay}>
				<TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={handleClose} />

				<View style={styles.container}>
					<View style={styles.header}>
						<Text style={styles.title}>{title}</Text>
					</View>

					<View style={styles.content}>
						<Text style={styles.label}>Nazwa uczestnika</Text>
						<TextInput
							style={styles.input}
							value={name}
							onChangeText={setName}
							placeholder="Imię i nazwisko"
							placeholderTextColor={colors.placeholder}
							autoFocus
							onSubmitEditing={handleSave}
						/>
					</View>

					<View style={styles.footer}>
						<TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
							<Text style={styles.cancelButtonText}>Anuluj</Text>
						</TouchableOpacity>

						<TouchableOpacity style={styles.saveButton} onPress={handleSave}>
							<Text style={styles.saveButtonText}>Zapisz</Text>
						</TouchableOpacity>
					</View>
				</View>
			</KeyboardAvoidingView>
		</Modal>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		overlay: {
			flex: 1,
			justifyContent: "flex-end",
		},
		backdrop: {
			flex: 1,
			backgroundColor: colors.modalOverlay,
		},
		container: {
			backgroundColor: colors.background,
			borderTopLeftRadius: 20,
			borderTopRightRadius: 20,
			paddingBottom: 24,
		},
		header: {
			padding: 20,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		title: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
		},
		content: {
			padding: 20,
		},
		label: {
			fontSize: 14,
			fontWeight: "500",
			color: colors.secondary,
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
		},
		footer: {
			flexDirection: "row",
			gap: 12,
			paddingHorizontal: 20,
		},
		cancelButton: {
			flex: 1,
			height: 48,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
		},
		cancelButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		saveButton: {
			flex: 1,
			height: 48,
			backgroundColor: colors.primary,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
		},
		saveButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
	});
