import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import { Member, MemberRequest } from "@shared/api/types/members";
import React, { useEffect, useState } from "react";
import {
	ActivityIndicator,
	KeyboardAvoidingView,
	Modal,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";

interface EditMemberModalProps {
	visible: boolean;
	member: Member | null;
	onClose: () => void;
	onUpdate: (memberId: string, data: MemberRequest) => Promise<void>;
}

export default function EditMemberModal({ visible, member, onClose, onUpdate }: EditMemberModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [nickname, setNickname] = useState("");
	const [isUpdating, setIsUpdating] = useState(false);

	useEffect(() => {
		if (visible && member) {
			setFirstName(member.first_name || "");
			setLastName(member.last_name || "");
			setNickname(member.nickname || "");
		}
	}, [visible, member]);

	const handleUpdate = async () => {
		if (!nickname.trim() || !member) {
			return;
		}

		try {
			setIsUpdating(true);
			const updateData: MemberRequest = {
				nickname: nickname.trim(),
				first_name: firstName.trim() || undefined,
				last_name: lastName.trim() || undefined,
			};
			await onUpdate(member.id, updateData);
			handleClose();
		} catch (error) {
			console.error("Error updating member:", error);
		} finally {
			setIsUpdating(false);
		}
	};

	const handleClose = () => {
		setFirstName("");
		setLastName("");
		setNickname("");
		onClose();
	};

	if (!member) return null;

	return (
		<Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
			<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.overlay}>
				<TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={handleClose} />
				<View style={styles.container}>
					<View style={styles.header}>
						<Text style={styles.title}>Edytuj uczestnika</Text>
						<TouchableOpacity onPress={handleClose}>
							<Text style={styles.closeButton}>✕</Text>
						</TouchableOpacity>
					</View>
					<ScrollView style={styles.content}>
						<View style={styles.inputGroup}>
							<Text style={styles.label}>Pseudonim *</Text>
							<TextInput
								style={styles.input}
								value={nickname}
								onChangeText={setNickname}
								placeholder="Wpisz pseudonim"
								placeholderTextColor={colors.textSecondary}
							/>
						</View>
						<View style={styles.inputGroup}>
							<Text style={styles.label}>Imię</Text>
							<TextInput
								style={styles.input}
								value={firstName}
								onChangeText={setFirstName}
								placeholder="Wpisz imię"
								placeholderTextColor={colors.textSecondary}
							/>
						</View>
						<View style={styles.inputGroup}>
							<Text style={styles.label}>Nazwisko</Text>
							<TextInput
								style={styles.input}
								value={lastName}
								onChangeText={setLastName}
								placeholder="Wpisz nazwisko"
								placeholderTextColor={colors.textSecondary}
							/>
						</View>
					</ScrollView>
					<View style={styles.footer}>
						<TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={handleClose} disabled={isUpdating}>
							<Text style={styles.cancelButtonText}>Anuluj</Text>
						</TouchableOpacity>
						<TouchableOpacity style={[styles.button, styles.updateButton]} onPress={handleUpdate} disabled={isUpdating || !nickname.trim()}>
							{isUpdating ? (
								<ActivityIndicator size="small" color={colors.onPrimary} />
							) : (
								<Text style={styles.updateButtonText}>Zapisz zmiany</Text>
							)}
						</TouchableOpacity>
					</View>
				</View>
			</KeyboardAvoidingView>
		</Modal>
	);
}

const makeStyles = (colors: ThemePallete) =>
	StyleSheet.create({
		overlay: {
			flex: 1,
			justifyContent: "flex-end",
		},
		backdrop: {
			flex: 1,
			backgroundColor: "rgba(0, 0, 0, 0.5)",
		},
		container: {
			backgroundColor: colors.background,
			borderTopLeftRadius: 20,
			borderTopRightRadius: 20,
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
			fontSize: 24,
			color: colors.textSecondary,
		},
		content: {
			padding: 20,
		},
		inputGroup: {
			marginBottom: 16,
		},
		label: {
			fontSize: 14,
			fontWeight: "500",
			color: colors.textSecondary,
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
		footer: {
			flexDirection: "row",
			gap: 12,
			padding: 20,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		button: {
			flex: 1,
			height: 48,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
		},
		cancelButton: {
			backgroundColor: colors.background,
			borderWidth: 1,
			borderColor: colors.border,
		},
		cancelButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.textSecondary,
		},
		updateButton: {
			backgroundColor: colors.primary,
		},
		updateButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
	});
