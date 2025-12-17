import AddMemberButton from "@/components/buttons/add-member-button";
import MemberNameDisplay from "@/components/common/member-name-display";
import ConfirmationModal from "@/components/modals/confirmation-modal";
import MemberModal from "@/components/modals/member-modal";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import DateTimePicker from "@react-native-community/datetimepicker";
import { getActivity, updateActivity } from "@shared/api/services/activity-service";
import { createMember, deleteMember, updateMember } from "@shared/api/services/member-service";
import { Activity, ActivityRequest } from "@shared/api/types/activities";
import { Member, MemberRequest } from "@shared/api/types/members";
import { useFocusEffect, useLocalSearchParams, useRouter, useNavigation } from "expo-router";
import { Calendar as CalendarIcon, Clock, Edit2, Trash2 } from "lucide-react-native";
import React, { useState, useLayoutEffect } from "react";
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

export default function EditActivity() {
	const router = useRouter();
	const navigation = useNavigation();
	const { activityId } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [activity, setActivity] = useState<Activity | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);

	const [title, setTitle] = useState("");
	const [date, setDate] = useState(new Date());
	const [time, setTime] = useState(new Date());
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [showTimePicker, setShowTimePicker] = useState(false);
	const [editMemberModalVisible, setEditMemberModalVisible] = useState(false);
	const [selectedMember, setSelectedMember] = useState<Member | null>(null);

	const [deleteMemberModalVisible, setDeleteMemberModalVisible] = useState(false);
	const [memberToDelete, setMemberToDelete] = useState<{ id: string; name: string } | null>(null);

	useLayoutEffect(() => {
		navigation.setOptions({
			headerRight: () => (
				<TouchableOpacity onPress={handleSave} style={styles.saveButton} disabled={isSaving}>
					{isSaving ? <ActivityIndicator size="small" color={colors.primary} /> : <Text style={styles.saveButtonText}>Zapisz</Text>}
				</TouchableOpacity>
			),
		});
	}, [navigation, isSaving, colors]);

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
			const activityDate = new Date(activity.date);
			setDate(activityDate);
			setTime(activityDate);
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

			const combinedDateTime = new Date(date);
			combinedDateTime.setHours(time.getHours());
			combinedDateTime.setMinutes(time.getMinutes());
			combinedDateTime.setSeconds(time.getSeconds());

			const updateData: ActivityRequest = {
				title: title.trim(),
				date: combinedDateTime.toISOString(),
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

	const handleUpdateMember = async (firstName: string = "", lastName: string = "", nickname: string) => {
		try {
			const payload: MemberRequest = {
				nickname: nickname.trim(),
			};

			if (firstName.trim()) payload.first_name = firstName.trim();
			if (lastName.trim()) payload.last_name = lastName.trim();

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

	const onTimeChange = (event: any, selectedTime?: Date) => {
		setShowTimePicker(Platform.OS === "ios");
		if (selectedTime) {
			setTime(selectedTime);
		}
	};

	const formatDate = (date: Date) => {
		return date.toLocaleDateString("pl-PL", {
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	const formatTime = (time: Date) => {
		return time.toLocaleTimeString("pl-PL", {
			hour: "2-digit",
			minute: "2-digit",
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
						<CalendarIcon size={20} color={colors.text} />
						<Text style={styles.dateText}>{formatDate(date)}</Text>
					</TouchableOpacity>
					{showDatePicker && (
						<DateTimePicker value={date} mode="date" display={Platform.OS === "ios" ? "spinner" : "default"} onChange={onDateChange} />
					)}
				</View>

				<View style={styles.section}>
					<Text style={styles.label}>Godzina</Text>
					<TouchableOpacity style={styles.dateButton} onPress={() => setShowTimePicker(true)}>
						<Clock size={20} color={colors.text} />
						<Text style={styles.dateText}>{formatTime(time)}</Text>
					</TouchableOpacity>
					{showTimePicker && (
						<DateTimePicker
							value={time}
							mode="time"
							display={Platform.OS === "ios" ? "spinner" : "default"}
							onChange={onTimeChange}
							is24Hour={true}
						/>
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
								<MemberNameDisplay member={member} />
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
				initialFirstName={selectedMember?.first_name ?? ""}
				initialLastName={selectedMember?.last_name ?? ""}
				initialNickname={selectedMember?.nickname ?? ""}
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
		loadingContainer: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
			backgroundColor: colors.background,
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
		saveButton: {
			paddingHorizontal: 8,
		},
		saveButtonText: {
			fontSize: 17,
			fontWeight: "600",
			color: colors.primary,
		},
	});
