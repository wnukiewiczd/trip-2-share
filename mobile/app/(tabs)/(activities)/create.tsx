import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, FlatList, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, UserPlus, Edit2, Trash2, Calendar } from "lucide-react-native";
import { ParticipantModal } from "../../../components/ParticipantModal";
import DateTimePicker from "@react-native-community/datetimepicker";

interface Participant {
	id: string;
	name: string;
}

export default function CreateActivity() {
	const router = useRouter();

	const [activityName, setActivityName] = useState("");
	const [activityDate, setActivityDate] = useState(new Date());
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [participants, setParticipants] = useState<Participant[]>([]);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);

	const handleAddParticipant = (name: string) => {
		const newParticipant: Participant = {
			id: Date.now().toString(),
			name,
		};
		setParticipants([...participants, newParticipant]);
	};

	const handleEditParticipant = (name: string) => {
		if (editingParticipant) {
			setParticipants(participants.map((p) => (p.id === editingParticipant.id ? { ...p, name } : p)));
			setEditingParticipant(null);
		}
	};

	const handleDeleteParticipant = (id: string) => {
		Alert.alert("Usuń uczestnika", "Czy na pewno chcesz usunąć tego uczestnika?", [
			{ text: "Anuluj", style: "cancel" },
			{
				text: "Usuń",
				style: "destructive",
				onPress: () => {
					setParticipants(participants.filter((p) => p.id !== id));
				},
			},
		]);
	};

	const openEditDialog = (participant: Participant) => {
		setEditingParticipant(participant);
		setIsModalOpen(true);
	};

	const closeModal = () => {
		setIsModalOpen(false);
		setEditingParticipant(null);
	};

	const handleSave = () => {
		if (activityName.trim() && participants.length > 0) {
			// Tutaj dodaj logikę zapisywania do API/store
			Alert.alert("Sukces", "Aktywność została utworzona", [
				{
					text: "OK",
					onPress: () => router.back(),
				},
			]);
		} else {
			Alert.alert("Błąd", "Wypełnij wszystkie pola i dodaj co najmniej jednego uczestnika");
		}
	};

	const onDateChange = (event: any, selectedDate?: Date) => {
		setShowDatePicker(Platform.OS === "ios");
		if (selectedDate) {
			setActivityDate(selectedDate);
		}
	};

	const isFormValid = activityName.trim() && participants.length > 0;

	const renderParticipant = ({ item }: { item: Participant }) => (
		<View style={styles.participantItem}>
			<View style={styles.participantInfo}>
				<View style={styles.avatar}>
					<Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
				</View>
				<Text style={styles.participantName}>{item.name}</Text>
			</View>

			<View style={styles.participantActions}>
				<TouchableOpacity onPress={() => openEditDialog(item)} style={styles.actionButton}>
					<Edit2 color="#6B7280" size={18} />
				</TouchableOpacity>

				<TouchableOpacity onPress={() => handleDeleteParticipant(item.id)} style={styles.actionButton}>
					<Trash2 color="#EF4444" size={18} />
				</TouchableOpacity>
			</View>
		</View>
	);

	return (
		<View style={styles.container}>
			{/* Header */}
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color="#111827" size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Nowa aktywność</Text>
				<View style={{ width: 24 }} />
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				{/* Form Card */}
				<View style={styles.card}>
					<Text style={styles.cardTitle}>Informacje podstawowe</Text>

					{/* Activity Name */}
					<View style={styles.inputGroup}>
						<Text style={styles.label}>Nazwa aktywności</Text>
						<TextInput
							style={styles.input}
							value={activityName}
							onChangeText={setActivityName}
							placeholder="np. Wyjazd na narty"
							placeholderTextColor="#9CA3AF"
						/>
					</View>

					{/* Activity Date */}
					<View style={styles.inputGroup}>
						<Text style={styles.label}>Data aktywności</Text>
						<TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
							<Calendar color="#6B7280" size={20} />
							<Text style={styles.dateText}>
								{activityDate.toLocaleDateString("pl-PL", {
									day: "numeric",
									month: "long",
									year: "numeric",
								})}
							</Text>
						</TouchableOpacity>
					</View>

					{showDatePicker && (
						<DateTimePicker
							value={activityDate}
							mode="date"
							display={Platform.OS === "ios" ? "spinner" : "default"}
							onChange={onDateChange}
						/>
					)}
				</View>

				{/* Participants Card */}
				<View style={styles.card}>
					<View style={styles.participantsHeader}>
						<Text style={styles.cardTitle}>Uczestnicy ({participants.length})</Text>

						<TouchableOpacity
							style={styles.addButton}
							onPress={() => {
								setEditingParticipant(null);
								setIsModalOpen(true);
							}}
						>
							<UserPlus color="#FFFFFF" size={16} />
							<Text style={styles.addButtonText}>Dodaj</Text>
						</TouchableOpacity>
					</View>

					{participants.length > 0 ? (
						<FlatList
							data={participants}
							renderItem={renderParticipant}
							keyExtractor={(item) => item.id}
							scrollEnabled={false}
							ItemSeparatorComponent={() => <View style={styles.separator} />}
						/>
					) : (
						<View style={styles.emptyState}>
							<Text style={styles.emptyText}>Dodaj uczestników aktywności</Text>
						</View>
					)}
				</View>

				{/* Validation Message */}
				{!isFormValid && (
					<View style={styles.validationMessage}>
						<Text style={styles.validationText}>Wypełnij wszystkie pola i dodaj co najmniej jednego uczestnika</Text>
					</View>
				)}

				{/* Save Button */}
				<TouchableOpacity
					style={[styles.saveButton, !isFormValid && styles.saveButtonDisabled]}
					onPress={handleSave}
					disabled={!isFormValid}
					activeOpacity={0.7}
				>
					<Text style={styles.saveButtonText}>Zapisz i kontynuuj</Text>
				</TouchableOpacity>
			</ScrollView>

			{/* Participant Modal */}
			<ParticipantModal
				visible={isModalOpen}
				onClose={closeModal}
				onSave={editingParticipant ? handleEditParticipant : handleAddParticipant}
				initialName={editingParticipant?.name}
				title={editingParticipant ? "Edytuj uczestnika" : "Dodaj uczestnika"}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#F9FAFB",
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingTop: 60,
		paddingBottom: 16,
		backgroundColor: "#FFFFFF",
		borderBottomWidth: 1,
		borderBottomColor: "#E5E7EB",
	},
	backButton: {
		padding: 4,
	},
	headerTitle: {
		fontSize: 18,
		fontWeight: "600",
		color: "#111827",
	},
	content: {
		flex: 1,
		padding: 16,
	},
	card: {
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		padding: 16,
		marginBottom: 16,
		borderWidth: 1,
		borderColor: "#E5E7EB",
	},
	cardTitle: {
		fontSize: 16,
		fontWeight: "600",
		color: "#111827",
		marginBottom: 16,
	},
	inputGroup: {
		marginBottom: 16,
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
		backgroundColor: "#FFFFFF",
	},
	dateButton: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		height: 48,
		borderWidth: 1,
		borderColor: "#D1D5DB",
		borderRadius: 8,
		paddingHorizontal: 16,
		backgroundColor: "#FFFFFF",
	},
	dateText: {
		fontSize: 16,
		color: "#111827",
	},
	participantsHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 16,
	},
	addButton: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		backgroundColor: "#10B981",
		paddingHorizontal: 12,
		paddingVertical: 8,
		borderRadius: 6,
	},
	addButtonText: {
		fontSize: 14,
		fontWeight: "600",
		color: "#FFFFFF",
	},
	participantItem: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: 12,
	},
	participantInfo: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		flex: 1,
	},
	avatar: {
		width: 40,
		height: 40,
		borderRadius: 20,
		backgroundColor: "#10B981",
		justifyContent: "center",
		alignItems: "center",
	},
	avatarText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
	participantName: {
		fontSize: 16,
		color: "#111827",
	},
	participantActions: {
		flexDirection: "row",
		gap: 8,
	},
	actionButton: {
		width: 36,
		height: 36,
		borderRadius: 18,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#F3F4F6",
	},
	separator: {
		height: 1,
		backgroundColor: "#E5E7EB",
	},
	emptyState: {
		paddingVertical: 32,
		alignItems: "center",
	},
	emptyText: {
		fontSize: 14,
		color: "#6B7280",
		textAlign: "center",
	},
	validationMessage: {
		backgroundColor: "#FEF2F2",
		borderRadius: 8,
		padding: 12,
		marginBottom: 16,
		borderWidth: 1,
		borderColor: "#FEE2E2",
	},
	validationText: {
		fontSize: 14,
		color: "#DC2626",
		textAlign: "center",
	},
	saveButton: {
		height: 48,
		backgroundColor: "#10B981",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 24,
	},
	saveButtonDisabled: {
		backgroundColor: "#D1D5DB",
	},
	saveButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
});
