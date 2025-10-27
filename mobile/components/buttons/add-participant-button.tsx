import { UserPlus } from "lucide-react-native";
import { Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "@/theme/theme-provider";
import ParticipantModal from "@/components/modals/participant-modal";
import { useState } from "react";

interface AddParticipantButtonInterface {
	activityId?: string;
	onParticipantAdd: (name: string) => void;
}

export default function AddParticipantButton({ activityId, onParticipantAdd }: AddParticipantButtonInterface) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [isModalOpen, setIsModalOpen] = useState(false);

	return (
		<>
			<TouchableOpacity style={styles.addButton} onPress={() => setIsModalOpen(true)}>
				<UserPlus color={colors.onPrimary} size={16} />
				<Text style={styles.addButtonText}>Dodaj</Text>
			</TouchableOpacity>

			<ParticipantModal visible={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={onParticipantAdd} title="Dodaj uczestnika" />
		</>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		addButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			paddingVertical: 10,
			paddingHorizontal: 16,
			backgroundColor: colors.primary,
			borderRadius: 8,
			marginBottom: 12,
		},
		addButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
	});
