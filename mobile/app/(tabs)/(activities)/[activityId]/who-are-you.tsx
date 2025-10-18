import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, UserPlus } from "lucide-react-native";
import { ParticipantModal } from "../../../../components/ParticipantModal";

interface Participant {
	id: string;
	name: string;
}

export default function WhoAreYou() {
	const router = useRouter();
	const { id } = useLocalSearchParams();

	// Mock data
	const [eventName] = useState("Wyjazd na narty");
	const [participants, setParticipants] = useState<Participant[]>([
		{ id: "1", name: "Jan Kowalski" },
		{ id: "2", name: "Anna Nowak" },
		{ id: "3", name: "Piotr Wiśniewski" },
		{ id: "4", name: "Maria Dąbrowska" },
		{ id: "5", name: "Tomasz Lewandowski" },
	]);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const handleSelectParticipant = (participantId: string) => {
		router.push(`/(tabs)/(activities)/${id}/receipts`);
	};

	const handleAddParticipant = (name: string) => {
		const newParticipant: Participant = {
			id: Date.now().toString(),
			name,
		};
		setParticipants([...participants, newParticipant]);
	};

	const renderParticipant = ({ item, index }: { item: Participant; index: number }) => (
		<TouchableOpacity
			style={[styles.participantCard, index % 2 === 0 ? styles.participantCardLeft : styles.participantCardRight]}
			onPress={() => handleSelectParticipant(item.id)}
			activeOpacity={0.7}
		>
			<View style={styles.participantAvatar}>
				<Text style={styles.participantAvatarText}>{item.name.charAt(0).toUpperCase()}</Text>
			</View>
			<Text style={styles.participantCardName}>{item.name}</Text>
		</TouchableOpacity>
	);

	return (
		<View style={styles.container}>
			{/* Header */}
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color="#111827" size={24} />
				</TouchableOpacity>
				<View style={styles.headerTitleContainer}>
					<Text style={styles.headerTitle}>Kim jesteś?</Text>
					<Text style={styles.headerSubtitle}>{eventName}</Text>
				</View>
				<View style={{ width: 24 }} />
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				{/* Description */}
				<Text style={styles.description}>Wybierz swoje imię z listy uczestników</Text>

				{/* Participants Grid */}
				<View style={styles.participantsGrid}>
					{participants.map((participant, index) => (
						<TouchableOpacity
							key={participant.id}
							style={styles.participantCard}
							onPress={() => handleSelectParticipant(participant.id)}
							activeOpacity={0.7}
						>
							<View style={styles.participantAvatar}>
								<Text style={styles.participantAvatarText}>{participant.name.charAt(0).toUpperCase()}</Text>
							</View>
							<Text style={styles.participantCardName}>{participant.name}</Text>
						</TouchableOpacity>
					))}
				</View>

				{/* Add Participant Button */}
				<TouchableOpacity style={styles.addButton} onPress={() => setIsModalOpen(true)} activeOpacity={0.7}>
					<UserPlus color="#10B981" size={20} />
					<Text style={styles.addButtonText}>Dodaj uczestnika</Text>
				</TouchableOpacity>

				{/* Helper Text */}
				<Text style={styles.helperText}>Nie ma Cię na liście? Dodaj siebie jako uczestnika</Text>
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
	headerTitleContainer: {
		flex: 1,
		alignItems: "center",
	},
	headerTitle: {
		fontSize: 18,
		fontWeight: "600",
		color: "#111827",
	},
	headerSubtitle: {
		fontSize: 14,
		color: "#6B7280",
		marginTop: 2,
	},
	content: {
		flex: 1,
		padding: 16,
	},
	description: {
		fontSize: 16,
		color: "#6B7280",
		textAlign: "center",
		marginBottom: 24,
	},
	participantsGrid: {
		flexDirection: "row",
		flexWrap: "wrap",
		justifyContent: "space-between",
		marginBottom: 24,
	},
	participantCard: {
		width: "48%",
		backgroundColor: "#FFFFFF",
		borderRadius: 16,
		padding: 20,
		marginBottom: 12,
		alignItems: "center",
		borderWidth: 1,
		borderColor: "#E5E7EB",
	},
	participantCardLeft: {
		marginRight: "1%",
	},
	participantCardRight: {
		marginLeft: "1%",
	},
	participantAvatar: {
		width: 64,
		height: 64,
		borderRadius: 32,
		backgroundColor: "#10B981",
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 12,
	},
	participantAvatarText: {
		fontSize: 24,
		fontWeight: "600",
		color: "#FFFFFF",
	},
	participantCardName: {
		fontSize: 16,
		fontWeight: "500",
		color: "#111827",
		textAlign: "center",
	},
	addButton: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		height: 48,
		backgroundColor: "#FFFFFF",
		borderRadius: 8,
		borderWidth: 1,
		borderColor: "#10B981",
		marginBottom: 12,
	},
	addButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#10B981",
	},
	helperText: {
		fontSize: 14,
		color: "#9CA3AF",
		textAlign: "center",
		marginBottom: 24,
	},
});
