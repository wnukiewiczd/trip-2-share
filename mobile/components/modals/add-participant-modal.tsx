import React, { useState, useEffect } from "react";
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";

interface ParticipantModalProps {
	visible: boolean;
	onClose: () => void;
	onSave: (name: string) => void;
	initialName?: string;
	title?: string;
}

export function AddParticipantModal({ visible, onClose, onSave, initialName = "", title = "Dodaj uczestnika" }: ParticipantModalProps) {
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
							placeholder="Jan Kowalski"
							placeholderTextColor="#9CA3AF"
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

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		justifyContent: "flex-end",
	},
	backdrop: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.5)",
	},
	container: {
		backgroundColor: "#FFFFFF",
		borderTopLeftRadius: 20,
		borderTopRightRadius: 20,
		paddingBottom: 24,
	},
	header: {
		padding: 20,
		borderBottomWidth: 1,
		borderBottomColor: "#E5E7EB",
	},
	title: {
		fontSize: 20,
		fontWeight: "600",
		color: "#111827",
	},
	content: {
		padding: 20,
	},
	label: {
		fontSize: 14,
		fontWeight: "500",
		color: "#374151",
		marginBottom: 8,
	},
	input: {
		height: 48,
		borderWidth: 1,
		borderColor: "#D1D5DB",
		borderRadius: 8,
		paddingHorizontal: 16,
		fontSize: 16,
		color: "#111827",
	},
	footer: {
		flexDirection: "row",
		gap: 12,
		paddingHorizontal: 20,
	},
	cancelButton: {
		flex: 1,
		height: 48,
		backgroundColor: "#F3F4F6",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
	},
	cancelButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#374151",
	},
	saveButton: {
		flex: 1,
		height: 48,
		backgroundColor: "#10B981",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
	},
	saveButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
});
