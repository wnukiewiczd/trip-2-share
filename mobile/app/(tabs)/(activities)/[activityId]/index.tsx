import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Calendar, Users, Edit, UserPlus, Trash2 } from "lucide-react-native";
import { ParticipantModal } from "@/components/ParticipantModal";

interface Participant {
	id: string;
	name: string;
}

export default function ActivityDetails() {
	const router = useRouter();
	const { id } = useLocalSearchParams();

	// Mock data
	const [activityData] = useState({
		id: id as string,
		name: "Wyjazd na narty",
		date: "2025-02-15",
	});

	const [participants, setParticipants] = useState<Participant[]>([
		{ id: "1", name: "Jan Kowalski" },
		{ id: "2", name: "Anna Nowak" },
		{ id: "3", name: "Piotr Wiśniewski" },
		{ id: "4", name: "Maria Dąbrowska" },
		{ id: "5", name: "Tomasz Lewandowski" },
	]);

	const [isModalOpen, setIsModalOpen] = useState(false);

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("pl-PL", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});
	};

	const handleAddParticipant = (name: string) => {
		const newParticipant: Participant = {
			id: Date.now().toString(),
			name,
		};
		setParticipants([...participants, newParticipant]);
	};

	const handleDeleteParticipant = (participantId: string) => {
		setParticipants(participants.filter((p) => p.id !== participantId));
	};

	const renderParticipant = ({ item }: { item: Participant }) => (
		<View style={styles.participantItem}>
			<View style={styles.participantInfo}>
				<View style={styles.avatar}>
					<Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
				</View>
				<Text style={styles.participantName}>{item.name}</Text>
			</View>

			<TouchableOpacity onPress={() => handleDeleteParticipant(item.id)} style={styles.deleteButton}>
				<Trash2 color="#EF4444" size={18} />
			</TouchableOpacity>
		</View>
	);

	return (
		<View style={styles.container}>
			{/* Header */}
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color="#111827" size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Szczegóły aktywności</Text>
				<View style={{ width: 24 }} />
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				{/* Activity Info Card */}
				<View style={styles.card}>
					<View style={styles.infoSection}>
						<Text style={styles.label}>Nazwa aktywności</Text>
						<Text style={styles.value}>{activityData.name}</Text>
					</View>

					<View style={styles.infoSection}>
						<View style={styles.iconLabel}>
							<Calendar color="#6B7280" size={16} />
							<Text style={styles.label}>Data</Text>
						</View>
						<Text style={styles.value}>{formatDate(activityData.date)}</Text>
					</View>
				</View>

				{/* Participants Card */}
				<View style={styles.card}>
					<View style={styles.participantsHeader}>
						<View style={styles.iconLabel}>
							<Users color="#6B7280" size={20} />
							<Text style={styles.cardTitle}>Uczestnicy ({participants.length})</Text>
						</View>

						<TouchableOpacity style={styles.addButton} onPress={() => setIsModalOpen(true)}>
							<UserPlus color="#FFFFFF" size={16} />
							<Text style={styles.addButtonText}>Dodaj</Text>
						</TouchableOpacity>
					</View>

					{/* Participants List */}
					{participants.length > 0 ? (
						<FlatList
							data={participants}
							renderItem={renderParticipant}
							keyExtractor={(item) => item.id}
							scrollEnabled={false}
							ItemSeparatorComponent={() => <View style={styles.separator} />}
						/>
					) : (
						<Text style={styles.emptyText}>Brak uczestników. Dodaj pierwszego uczestnika.</Text>
					)}
				</View>

				{/* Edit Button */}
				<TouchableOpacity style={styles.editButton} onPress={() => console.log("Edit activity")}>
					<Edit color="#FFFFFF" size={18} />
					<Text style={styles.editButtonText}>Edytuj aktywność</Text>
				</TouchableOpacity>
			</ScrollView>

			{/* Participant Modal */}
			<ParticipantModal
				visible={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				onSave={handleAddParticipant}
				title="Dodaj uczestnika"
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
	infoSection: {
		marginBottom: 16,
	},
	label: {
		fontSize: 12,
		color: "#6B7280",
		marginBottom: 4,
		fontWeight: "500",
	},
	value: {
		fontSize: 16,
		color: "#111827",
		fontWeight: "500",
	},
	iconLabel: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		marginBottom: 4,
	},
	cardTitle: {
		fontSize: 16,
		fontWeight: "600",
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
	deleteButton: {
		padding: 8,
	},
	separator: {
		height: 1,
		backgroundColor: "#E5E7EB",
	},
	emptyText: {
		fontSize: 14,
		color: "#6B7280",
		textAlign: "center",
		paddingVertical: 24,
	},
	editButton: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		backgroundColor: "#10B981",
		paddingVertical: 16,
		borderRadius: 8,
		marginBottom: 24,
	},
	editButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
});
