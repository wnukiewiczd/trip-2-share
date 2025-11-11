import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import {Plus, Users, Calendar, ChevronRight, Trash2} from "lucide-react-native";
import Toast from "react-native-toast-message";
import { useTheme } from "@/theme/theme-provider";
import {deleteActivity, getActivities} from "@shared/api/services/activity-service";
import { Activity } from "@shared/api/types/activities";
import DeleteConfirmationModal from "@/components/modals/delete-confirmation-modal";

export default function Activities() {
	const router = useRouter();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [activities, setActivities] = useState<Activity[]>([]);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [activityToDelete, setActivityToDelete] = useState<string | null>(null);

	const fetchActivities = async (isRefreshing = false) => {
		try {
			if (!isRefreshing) setLoading(true);
			const fetchedActivities = await getActivities();

			setActivities(fetchedActivities);
		} catch (error) {
			console.error("Error fetching activities:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się pobrać aktywności",
			});
		} finally {
			setLoading(false);
			setRefreshing(false);
		}
	};

	useFocusEffect(
		React.useCallback(() => {
			fetchActivities();
		}, [])
	);

	const onRefresh = () => {
		setRefreshing(true);
		fetchActivities(true);
	};

    const handleDeletePress = (activityId: string, e: any) => {
        e.stopPropagation();
        setActivityToDelete(activityId);
        setDeleteModalVisible(true);
    };

    const handleDeleteConfirm = async () => {
        if (!activityToDelete) return;

        try {
            await deleteActivity(activityToDelete);
            Toast.show({
                type: "success",
                text1: "Sukces",
                text2: "Aktywność została usunięta",
            });
            setDeleteModalVisible(false);
            setActivityToDelete(null);
            fetchActivities();
        } catch (error) {
            console.error("Error deleting activity:", error);
            Toast.show({
                type: "error",
                text1: "Błąd",
                text2: "Nie udało się usunąć aktywności",
            });
        }
    };

    const handleDeleteCancel = () => {
        setDeleteModalVisible(false);
        setActivityToDelete(null);
    };

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("pl-PL", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});
	};

	const renderActivity = ({ item }: { item: Activity }) => (
		<TouchableOpacity
			style={styles.activityCard}
			onPress={() => {
				router.push(`/(tabs)/(activities)/${item.id}/who-are-you`);
			}}
			activeOpacity={0.7}
		>
            <View style={styles.activityHeader}>
                <Text style={styles.activityName}>{item.title}</Text>
                <TouchableOpacity
                    onPress={(e) => handleDeletePress(item.id, e)}
                    style={styles.deleteIcon}
                    activeOpacity={0.7}
                >
                    <Trash2 size={20} color={colors.danger}/>
                </TouchableOpacity>
                <ChevronRight color={colors.primary} size={20} />
            </View>

			<View style={styles.activityInfo}>
				<View style={styles.infoRow}>
					<Calendar color={colors.primary} size={16} />
					<Text style={styles.infoText}>{formatDate(item.date)}</Text>
				</View>

				<View style={styles.infoRow}>
					<Users color={colors.primary} size={16} />
					<Text style={styles.infoText}>{item.members.length} uczestników</Text>
				</View>
			</View>

			<TouchableOpacity
				style={styles.detailsButton}
				onPress={(e) => {
					e.stopPropagation();
					router.push(`/(tabs)/(activities)/${item.id}`);
				}}
				activeOpacity={0.8}
			>
				<Text style={styles.detailsButtonText}>Szczegóły</Text>
			</TouchableOpacity>
		</TouchableOpacity>
	);

	if (loading) {
		return (
			<View style={[styles.container, styles.centered]}>
				<ActivityIndicator size="large" color={colors.primary} />
				<Text style={styles.loadingText}>Ładowanie aktywności...</Text>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<View>
					<Text style={styles.title}>Aktywności</Text>
					<Text style={styles.subtitle}>Zarządzaj swoimi grupowymi wydatkami</Text>
				</View>
			</View>

			{activities.length > 0 ? (
				<FlatList
					data={activities}
					renderItem={renderActivity}
					keyExtractor={(item) => item.id}
					contentContainerStyle={styles.listContent}
					showsVerticalScrollIndicator={false}
					refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
				/>
			) : (
				<View style={styles.emptyState}>
					<Text style={styles.emptyTitle}>Brak aktywności</Text>
					<Text style={styles.emptyText}>Utwórz swoją pierwszą aktywność, aby zacząć zarządzać kosztami</Text>
				</View>
			)}

			<TouchableOpacity style={styles.fab} onPress={() => router.push("/(tabs)/(activities)/create")} activeOpacity={0.8}>
				<Plus color={colors.onPrimary} size={24} />
			</TouchableOpacity>

            <DeleteConfirmationModal
                visible={deleteModalVisible}
                title="Usuń aktywność"
                message="Czy na pewno chcesz usunąć tę aktywność? Ta operacja jest nieodwracalna."
                onConfirm={handleDeleteConfirm}
                onCancel={handleDeleteCancel}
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
		centered: {
			justifyContent: "center",
			alignItems: "center",
		},
		loadingText: {
			marginTop: 12,
			fontSize: 14,
			color: colors.secondary,
		},
		header: {
			backgroundColor: colors.background,
			paddingHorizontal: 24,
			paddingTop: 60,
			paddingBottom: 24,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		title: {
			fontSize: 32,
			fontWeight: "bold",
			color: colors.primary,
			marginBottom: 4,
		},
		subtitle: {
			fontSize: 14,
			color: colors.secondary,
		},
		listContent: {
			padding: 16,
		},
		activityCard: {
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 12,
			borderWidth: 1,
			borderColor: colors.border,
		},
		activityHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 12,
		},
		activityName: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.text,
			flex: 1,
		},
        deleteIcon: {
            padding: 4,
            marginLeft: 8,
        },
		activityInfo: {
			gap: 8,
			marginBottom: 16,
		},
		infoRow: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
		},
		infoText: {
			fontSize: 14,
			color: colors.secondary,
		},
		emptyState: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
			padding: 24,
		},
		emptyTitle: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 8,
		},
		emptyText: {
			fontSize: 14,
			color: colors.secondary,
			textAlign: "center",
		},
		fab: {
			position: "absolute",
			right: 24,
			bottom: 24,
			width: 56,
			height: 56,
			borderRadius: 28,
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
			elevation: 4,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.25,
			shadowRadius: 3.84,
		},
		detailsButton: {
			width: "100%",
			paddingVertical: 14,
			borderRadius: 8,
			alignItems: "center",
			justifyContent: "center",
			marginTop: 12,
			backgroundColor: colors.primary,
		},
		detailsButtonText: {
			color: colors.onPrimary,
			fontSize: 16,
			fontWeight: "600",
		},
	});
