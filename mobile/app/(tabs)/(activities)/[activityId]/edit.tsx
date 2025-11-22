import AddMemberButton from "@/components/buttons/add-member-button";
import ConfirmationModal from "@/components/modals/confirmation-modal";
import MemberModal from "@/components/modals/member-modal";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import DateTimePicker from "@react-native-community/datetimepicker";
import {deleteActivity, getActivity, updateActivity} from "@shared/api/services/activity-service";
import { createMember, deleteMember, updateMember } from "@shared/api/services/member-service";
import { Activity, ActivityRequest } from "@shared/api/types/activities";
import { Member } from "@shared/api/types/members";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Calendar as CalendarIcon, Edit2, Trash2 } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

export default function EditActivity() {
	const router = useRouter();
	const { activityId } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [activity, setActivity] = useState<Activity | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);

	const [title, setTitle] = useState("");
	const [date, setDate] = useState(new Date());
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [editMemberModalVisible, setEditMemberModalVisible] = useState(false);
	const [selectedMember, setSelectedMember] = useState<Member | null>(null);

	const [deleteMemberModalVisible, setDeleteMemberModalVisible] = useState(false);
	const [memberToDelete, setMemberToDelete] = useState<{ id: string; name: string } | null>(null);
    const [deleteAcivityModalVisible, setDeleteActivityModalVisible] = useState(false);

	useFocusEffect(
		React.useCallback(() => {
			fetchActivity();
		}, [])
	);

	const fetchActivity = async () => {
		try {
			setIsLoading(true);
			const activity = await getActivity(activityId as string);

			setActivity(activity);
			setTitle(activity.title);
			setDate(new Date(activity.date));
		} catch (error) {
			console.error("Error fetching activity:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się załadować aktywności",
			});
			router.back();
		} finally {
			setIsLoading(false);
		}
	};

    const handleDeleteActivity = async () => {
        try {
            await deleteActivity(String(activityId));
            Toast.show({
                type: "success",
                text1: "Sukces",
                text2: "Aktywność została usunięta",
            });
            setDeleteActivityModalVisible(false);
            router.replace(`/(tabs)/(activities)`);
        } catch (error) {
            console.error("Error deleting activity:", error);
            Toast.show({
                type: "error",
                text1: "Błąd",
                text2: "Nie udało się usunąć aktywności",
            });
        }
    };

	const handleSave = async () => {
		if (!title.trim()) {
			Toast.show({
				type: "error",
				text1: "Błąd walidacji",
				text2: "Tytuł jest wymagany",
			});
			return;
		}

		if (!activity) return;

		try {
			setIsSaving(true);

			const updateData: ActivityRequest = {
				title: title.trim(),
				date: date.toISOString(),
				status: activity.status,
				members_ids: activity.members.map((m) => m.id),
			};

			await updateActivity(activityId as string, updateData);

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Aktywność została zaktualizowana",
			});
			router.back();
		} catch (error) {
			console.error("Error updating activity:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się zaktualizować aktywności",
			});
		} finally {
			setIsSaving(false);
		}
	};

	const handleAddMember = async (firstName: string, lastName: string, nickname: string) => {
		if (!activityId || typeof activityId !== "string" || !activity) return;

		try {
			const newMember = await createMember({
				first_name: firstName || undefined,
				last_name: lastName || undefined,
				nickname,
			});

			const updatedMemberIds = [...activity.members.map((m) => m.id), newMember.id];

			await updateActivity(activityId, {
				title: activity.title,
				date: activity.date,
				members_ids: updatedMemberIds,
			});

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Uczestnik został dodany",
			});

			fetchActivity();
		} catch (error) {
			console.error("Error adding member:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się dodać uczestnika",
			});
		}
	};

	const handleEditMember = (member: Member) => {
		setSelectedMember(member);
		setEditMemberModalVisible(true);
	};

	const handleUpdateMember = async (firstName: string, lastName: string, nickname: string) => {
		try {
			const payload = {
				first_name: firstName,
				last_name: lastName,
				nickname: nickname,
			};
			await updateMember(String(selectedMember?.id), payload);
			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Uczestnik został zaktualizowany",
			});
			setEditMemberModalVisible(false);
			setSelectedMember(null);
			fetchActivity();
		} catch (error) {
			console.error("Error updating member:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się zaktualizować uczestnika",
			});
		}
	};

	const handleDeleteMember = (memberId: string, memberName: string) => {
		setMemberToDelete({ id: memberId, name: memberName });
		setDeleteMemberModalVisible(true);
	};

	const confirmDeleteMember = async () => {
		if (!memberToDelete) return;

		try {
			await deleteMember(memberToDelete.id);

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Uczestnik został usunięty",
			});

			setDeleteMemberModalVisible(false);
			setMemberToDelete(null);
			fetchActivity();
		} catch (error) {
			console.error("Error deleting member:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się usunąć uczestnika",
			});
		}
	};

	const cancelDeleteMember = () => {
		setDeleteMemberModalVisible(false);
		setMemberToDelete(null);
	};

	const onDateChange = (event: any, selectedDate?: Date) => {
		setShowDatePicker(Platform.OS === "ios");
		if (selectedDate) {
			setDate(selectedDate);
		}
	};

	const formatDate = (date: Date) => {
		return date.toLocaleDateString("pl-PL", {
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	if (isLoading) {
		return (
			<View style={styles.loadingContainer}>
				<ActivityIndicator size="large" color={colors.primary} />
			</View>
		);
	}

	if (!activity) {
        return (
            <View style={[styles.container, styles.centered]}>
                <Text style={styles.loadingText}>Nie znaleziono aktywności</Text>
            </View>
        );
	}

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft size={24} color={colors.primary} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Edytuj aktywność</Text>
                <View style={styles.headerButtonsContainer}>
                    <TouchableOpacity onPress={() => setDeleteActivityModalVisible(true)} style={styles.headerDeleteButton}>
                        <Text style={styles.headerDeleteButtonText}>Usuń</Text>
                    </TouchableOpacity>
                    <View style={{ width: 6 }} />
                    <TouchableOpacity onPress={handleSave} style={styles.saveButton} disabled={isSaving}>
                        {isSaving ? <ActivityIndicator size="small" color={colors.onPrimary} /> : <Text style={styles.saveButtonText}>Zapisz</Text>}
                    </TouchableOpacity>
                </View>
			</View>

			<ScrollView style={styles.content}>
				<View style={styles.section}>
					<Text style={styles.label}>Tytuł</Text>
					<TextInput
						style={styles.input}
						value={title}
						onChangeText={setTitle}
						placeholder="Wpisz tytuł aktywności"
						placeholderTextColor={colors.textSecondary}
					/>
				</View>

				<View style={styles.section}>
					<Text style={styles.label}>Data</Text>
					<TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
						<CalendarIcon size={20} color={colors.primary} />
						<Text style={styles.dateText}>{formatDate(date)}</Text>
					</TouchableOpacity>
					{showDatePicker && (
						<DateTimePicker value={date} mode="date" display={Platform.OS === "ios" ? "spinner" : "default"} onChange={onDateChange} />
					)}
				</View>

				<View style={styles.section}>
					<View style={styles.membersHeader}>
						<Text style={styles.label}>Uczestnicy ({activity.members.length})</Text>
						<AddMemberButton onMemberAdd={handleAddMember} />
					</View>
					{activity.members.map((member) => (
						<View key={member.id} style={styles.memberItem}>
							<View style={styles.memberInfo}>
								<Text style={styles.memberName}>{member.nickname}</Text>
								{(member.first_name || member.last_name) && (
									<Text style={styles.memberDetails}>{[member.first_name, member.last_name].filter(Boolean).join(" ")}</Text>
								)}
							</View>
							<View style={styles.memberActions}>
								<TouchableOpacity style={styles.actionButton} onPress={() => handleEditMember(member)}>
									<Edit2 size={20} color={colors.primary} />
								</TouchableOpacity>
								<TouchableOpacity
									style={styles.actionButton}
									onPress={() => handleDeleteMember(member.id, `${member.first_name} ${member.last_name}`)}
								>
									<Trash2 size={20} color={colors.danger} />
								</TouchableOpacity>
							</View>
						</View>
					))}
				</View>
			</ScrollView>

			<MemberModal
				visible={editMemberModalVisible}
				initialFirstName={selectedMember?.first_name}
				initialLastName={selectedMember?.last_name}
				initialNickname={selectedMember?.nickname}
				onClose={() => {
					setEditMemberModalVisible(false);
					setSelectedMember(null);
				}}
				onSave={handleUpdateMember}
			/>

			<ConfirmationModal
				visible={deleteMemberModalVisible}
				type="danger"
				title="Usuń uczestnika"
				message={`Czy na pewno chcesz usunąć uczestnika ${memberToDelete?.name || ""}? Ta operacja jest nieodwracalna.`}
				onConfirm={confirmDeleteMember}
				onCancel={cancelDeleteMember}
			/>

            <ConfirmationModal
                visible={deleteAcivityModalVisible}
                type="danger"
                title="Usuń aktywność"
                message="Czy na pewno chcesz usunąć tę aktywność? Zostaną usunięte również wszystkie powiązane paragony. Ta operacja jest nieodwracalna."
                onConfirm={handleDeleteActivity}
                onCancel={() => setDeleteActivityModalVisible(false)}
            />
		</View>
	);
}

const makeStyles = (colors: ThemePallete) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
        centered: {
            justifyContent: "center",
            alignItems: "center",
        },
        loadingText: {
            marginTop: 12,
            fontSize: 14,
            color: colors.textSecondary,
        },
        headerButtonsContainer: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
        },
		loadingContainer: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
			backgroundColor: colors.background,
		},
		header: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			paddingHorizontal: 16,
			paddingVertical: 12,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
			backgroundColor: colors.background,
		},
		backButton: {
			padding: 8,
		},
		headerTitle: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.text,
			flex: 1,
			textAlign: "center",
			marginHorizontal: 16,
		},
		saveButton: {
			flexDirection: "row",
			alignItems: "center",
			gap: 6,
			backgroundColor: colors.primary,
			padding: 8,
			borderRadius: 8,
			minWidth: 70,
			justifyContent: "center",
		},
		saveButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		content: {
			flex: 1,
			padding: 16,
		},
		section: {
			marginBottom: 24,
		},
		label: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 8,
		},
		input: {
			backgroundColor: colors.background,
			borderWidth: 1,
			borderColor: colors.border,
			borderRadius: 8,
			padding: 12,
			fontSize: 16,
			color: colors.text,
		},
		dateButton: {
			backgroundColor: colors.background,
			borderWidth: 1,
			borderColor: colors.border,
			borderRadius: 8,
			padding: 12,
			flexDirection: "row",
			alignItems: "center",
			gap: 12,
		},
		dateText: {
			fontSize: 16,
			color: colors.text,
			flex: 1,
		},
		membersHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 12,
		},
		memberItem: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			backgroundColor: colors.background,
			borderWidth: 1,
			borderColor: colors.border,
			borderRadius: 8,
			padding: 12,
			marginBottom: 8,
		},
		memberInfo: {
			flex: 1,
		},
		memberName: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 4,
		},
		memberDetails: {
			fontSize: 14,
			color: colors.textSecondary,
		},
		memberActions: {
			flexDirection: "row",
			gap: 8,
		},
		actionButton: {
			padding: 8,
		},
        headerDeleteButton: {
            backgroundColor: colors.danger,
            padding: 8,
            borderRadius: 8,
        },
        headerDeleteButtonText: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.onPrimary,
        },
	});
