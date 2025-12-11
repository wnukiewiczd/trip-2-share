import AddMemberButton from "@/components/buttons/add-member-button";
import MemberNameDisplay from "@/components/common/member-name-display";
import ConfirmationModal from "@/components/modals/confirmation-modal";
import MemberModal from "@/components/modals/member-modal";
import { useTheme } from "@/theme/theme-provider";
import DateTimePicker from "@react-native-community/datetimepicker";
import { createActivity } from "@shared/api/services/activity-service";
import { createMember } from "@shared/api/services/member-service";
import { type ActivityRequest } from "@shared/api/types/activities";
import { type Member } from "@shared/api/types/members";
import { useRouter } from "expo-router";
import { ArrowLeft, Calendar, Edit2, Trash2, Clock } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

export default function CreateActivity() {
	const router = useRouter();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [activityName, setActivityName] = useState("");
	const [activityDate, setActivityDate] = useState(new Date());
    const [activityTime, setActivityTime] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [members, setMembers] = useState<Member[]>([]);
	const [editingMember, setEditingMember] = useState<Member | null>(null);
	const [isCreating, setIsCreating] = useState(false);

	const [deleteMemberModalVisible, setDeleteMemberModalVisible] = useState(false);
	const [memberToDelete, setMemberToDelete] = useState<{ id: string; name: string } | null>(null);

	const handleAddMember = (firstName: string, lastName: string, nickname: string) => {
		const newMember: Member = {
			id: Date.now().toString(),
			first_name: firstName.trim() || undefined,
			last_name: lastName.trim() || undefined,
			nickname: nickname.trim(),
		};
		setMembers([...members, newMember]);
	};

	const handleEditMember = (firstName: string, lastName: string, nickname: string) => {
		if (editingMember) {
			setMembers(
				members.map((m) =>
					m.id === editingMember.id
						? {
								...m,
								first_name: firstName.trim() || undefined,
								last_name: lastName.trim() || undefined,
								nickname: nickname.trim(),
						  }
						: m
				)
			);
			setEditingMember(null);
		}
	};

	const handleDeleteMember = (id: string, name: string) => {
		setMemberToDelete({ id, name });
		setDeleteMemberModalVisible(true);
	};

	const confirmDeleteMember = () => {
		if (!memberToDelete) return;

		setMembers(members.filter((m) => m.id !== memberToDelete.id));

		Toast.show({
			type: "success",
			text1: "Sukces",
			text2: "Uczestnik został usunięty",
		});

		setDeleteMemberModalVisible(false);
		setMemberToDelete(null);
	};

	const cancelDeleteMember = () => {
		setDeleteMemberModalVisible(false);
		setMemberToDelete(null);
	};

	const startMemberEdit = (member: Member) => {
		setEditingMember(member);
	};

	const handleCreate = async () => {
		if (!activityName.trim() || members.length === 0) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Wypełnij wszystkie pola i dodaj co najmniej jednego uczestnika",
			});
			return;
		}

		setIsCreating(true);

		try {
			const memberIds: string[] = [];

			for (const member of members) {
				try {
					const createdMember = await createMember({
						first_name: member.first_name,
						last_name: member.last_name,
						nickname: member.nickname,
					});
					memberIds.push(createdMember.id);
				} catch (error) {
					Toast.show({
						type: "error",
						text1: "Błąd",
						text2: `Nie udało się utworzyć uczestnika: ${member.nickname}`,
					});
					setIsCreating(false);
					return;
				}
			}

            const combinedDateTime = new Date(activityDate);
            combinedDateTime.setHours(activityTime.getHours());
            combinedDateTime.setMinutes(activityTime.getMinutes());
            combinedDateTime.setSeconds(activityTime.getSeconds());

            const activityData: ActivityRequest = {
                title: activityName.trim(),
                date: combinedDateTime.toISOString(),
                members_ids: memberIds,
            };

            const createdActivity = await createActivity(activityData);
			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Aktywność została utworzona!",
			});

			router.replace(`/(tabs)/(activities)/${createdActivity.id}/who-are-you`);
		} catch (error) {
			console.error("Error creating activity:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się utworzyć aktywności",
			});
		} finally {
			setIsCreating(false);
		}
	};

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === "ios");
        if (selectedDate) {
            setActivityDate(selectedDate);
        }
    };

    const onTimeChange = (event: any, selectedTime?: Date) => {
        setShowTimePicker(Platform.OS === "ios");
        if (selectedTime) {
            setActivityTime(selectedTime);
        }
    };

    const isFormValid = activityName.trim() && members.length > 0;

	const renderMember = ({ item }: { item: Member }) => (
		<View style={styles.memberItem}>
			<View style={styles.memberInfo}>
				<View style={styles.avatar}>
					<Text style={styles.avatarText}>{item.nickname.charAt(0).toUpperCase()}</Text>
				</View>
				<MemberNameDisplay member={item} />
			</View>

			<View style={styles.memberActions}>
				<TouchableOpacity onPress={() => startMemberEdit(item)} style={styles.actionButton}>
					<Edit2 color={colors.primary} size={18} />
				</TouchableOpacity>

				<TouchableOpacity
					onPress={() => handleDeleteMember(item.id, `${item.first_name ?? ""} ${item.last_name ?? ""}`.trim())}
					style={styles.actionButton}
				>
					<Trash2 color={colors.danger} size={18} />
				</TouchableOpacity>
			</View>
		</View>
	);

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Nowa aktywność</Text>
				<View style={{ width: 24 }} />
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<View style={styles.card}>
					<Text style={styles.cardTitle}>Informacje podstawowe</Text>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Nazwa aktywności</Text>
						<TextInput
							style={styles.input}
							value={activityName}
							onChangeText={setActivityName}
							placeholder="Wpisz nazwę aktywności"
							placeholderTextColor="#9CA3AF"
							editable={!isCreating}
						/>
					</View>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Data aktywności</Text>
						<TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)} disabled={isCreating}>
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

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Godzina aktywności</Text>
                        <TouchableOpacity style={styles.dateButton} onPress={() => setShowTimePicker(true)} disabled={isCreating}>
                            <Clock size={20} color={colors.text} />
                            <Text style={styles.dateText}>
                                {activityTime.toLocaleTimeString("pl-PL", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </Text>
                        </TouchableOpacity>
                        {showTimePicker && (
                            <DateTimePicker value={activityTime} mode="time" display={Platform.OS === "ios" ? "spinner" : "default"} onChange={onTimeChange} is24Hour={true} />
                        )}
                    </View>
                </View>

				<View style={styles.card}>
					<View style={styles.membersHeader}>
						<Text style={styles.cardTitle}>Uczestnicy ({members.length})</Text>
						{!isCreating && <AddMemberButton onMemberAdd={handleAddMember} />}
					</View>

					{members.length > 0 ? (
						<FlatList
							data={members}
							renderItem={renderMember}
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

				<TouchableOpacity
					style={[styles.saveButton, (!isFormValid || isCreating) && styles.saveButtonDisabled]}
					onPress={handleCreate}
					disabled={!isFormValid || isCreating}
					activeOpacity={0.7}
				>
					{isCreating ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.saveButtonText}>Utwórz</Text>}
				</TouchableOpacity>
			</ScrollView>

			<MemberModal
				visible={editingMember !== null}
				onClose={() => setEditingMember(null)}
				onSave={handleEditMember}
				title="Edytuj uczestnika"
				initialFirstName={editingMember?.first_name ?? ""}
				initialLastName={editingMember?.last_name ?? ""}
				initialNickname={editingMember?.nickname ?? ""}
			/>

			<ConfirmationModal
				visible={deleteMemberModalVisible}
				type="danger"
				title="Usuń uczestnika"
				message={`Czy na pewno chcesz usunąć uczestnika ${memberToDelete?.name || ""}? Ta operacja jest nieodwracalna.`}
				onConfirm={confirmDeleteMember}
				onCancel={cancelDeleteMember}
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
		headerTitle: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.primary,
		},
		content: {
			flex: 1,
			padding: 16,
		},
		card: {
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 16,
			borderWidth: 1,
			borderColor: colors.border,
		},
		cardTitle: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 16,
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
		dateButton: {
			flexDirection: "row",
			alignItems: "center",
			gap: 12,
			height: 48,
			borderWidth: 1,
			borderColor: colors.border,
			borderRadius: 8,
			paddingHorizontal: 16,
			backgroundColor: colors.background,
		},
		dateText: {
			fontSize: 16,
			color: colors.text,
		},
		membersHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 16,
		},
		memberItem: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			paddingVertical: 12,
		},
		memberInfo: {
			flexDirection: "row",
			alignItems: "center",
			gap: 12,
			flex: 1,
		},
		avatar: {
			width: 40,
			height: 40,
			borderRadius: 20,
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
		},
		avatarText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		memberActions: {
			flexDirection: "row",
			gap: 8,
		},
		actionButton: {
			width: 36,
			height: 36,
			borderRadius: 18,
			justifyContent: "center",
			alignItems: "center",
			backgroundColor: colors.secondary,
		},
		separator: {
			height: 1,
			backgroundColor: colors.border,
		},
		emptyState: {
			paddingVertical: 32,
			alignItems: "center",
		},
		emptyText: {
			fontSize: 14,
			color: colors.secondary,
			textAlign: "center",
		},
		saveButton: {
			height: 48,
			backgroundColor: colors.primary,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
			marginBottom: 24,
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
