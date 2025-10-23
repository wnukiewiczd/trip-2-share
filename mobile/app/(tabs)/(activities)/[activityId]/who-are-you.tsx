import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, UserPlus } from "lucide-react-native";
import { AddParticipantModal } from "../../../../components/modals/add-participant-modal";
import { useTheme } from "@/theme/theme-provider";

interface Participant {
	id: string;
	name: string;
}

export default function WhoAreYou() {
	const router = useRouter();
	const { id } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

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
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<View style={styles.headerTitleContainer}>
					<Text style={styles.headerTitle}>Kim jesteś?</Text>
					<Text style={styles.headerSubtitle}>{eventName}</Text>
				</View>
				<View style={{ width: 24 }} />
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<Text style={styles.description}>Wybierz swoje imię z listy uczestników</Text>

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

				<TouchableOpacity style={styles.addButton} onPress={() => setIsModalOpen(true)} activeOpacity={0.7}>
					<UserPlus color={colors.primary} size={20} />
					<Text style={styles.addButtonText}>Dodaj uczestnika</Text>
				</TouchableOpacity>

				<Text style={styles.helperText}>Nie ma Cię na liście? Dodaj siebie jako uczestnika</Text>
			</ScrollView>

			<AddParticipantModal
				visible={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				onSave={handleAddParticipant}
				title="Dodaj uczestnika"
			/>
		</View>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
		header: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			paddingHorizontal: 16,
			paddingTop: 60,
			paddingBottom: 16,
			backgroundColor: colors.background,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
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
			color: colors.primary,
		},
		headerSubtitle: {
			fontSize: 14,
			color: colors.secondary,
			marginTop: 2,
		},
		content: {
			flex: 1,
			padding: 16,
		},
		description: {
			fontSize: 16,
			color: colors.secondary,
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
			backgroundColor: colors.background,
			borderRadius: 16,
			padding: 20,
			marginBottom: 12,
			alignItems: "center",
			borderWidth: 1,
			borderColor: colors.border,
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
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
			marginBottom: 12,
		},
		participantAvatarText: {
			fontSize: 24,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		participantCardName: {
			fontSize: 16,
			fontWeight: "500",
			color: colors.text,
			textAlign: "center",
		},
		addButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			height: 48,
			backgroundColor: colors.primary,
			borderRadius: 8,
			marginBottom: 12,
		},
		addButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		helperText: {
			fontSize: 14,
			color: colors.secondary,
			textAlign: "center",
			marginBottom: 24,
		},
	});
