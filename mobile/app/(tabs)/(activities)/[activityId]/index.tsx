import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { ArrowLeft, Calendar, Users, Edit, Trash2 } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";
import AddMemberButton from "@/components/buttons/add-member-button";
import { getActivity } from "@shared/api/services/activity-service";
import { createMember } from "@shared/api/services/member-service";
import { Activity } from "@shared/api/types/activities";
import { Member } from "@shared/api/types/members";
import Toast from "react-native-toast-message";

export default function ActivityDetails() {
  const router = useRouter();
  const { activityId } = useLocalSearchParams();

  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [activity, setActivity] = useState<Activity | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const fetchedActivity = await getActivity(String(activityId));

      setActivity(fetchedActivity);
      setMembers(fetchedActivity.members || []);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Nie udało się pobrać aktywności",
      });
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchData();
    }, [activityId])
  );

  const formatDate = (dateString: string) => {
    if (!dateString) return "Brak daty";
    const date = new Date(dateString);
    return date.toLocaleDateString("pl-PL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleAddMember = async (
    firstName: string,
    lastName: string,
    nickname: string
  ) => {
    try {
      const newMember = await createMember({
        first_name: firstName || undefined,
        last_name: lastName || undefined,
        nickname,
      });

      Toast.show({
        type: "success",
        text1: "Sukces",
        text2: "Uczestnik został dodany",
      });

      fetchData();
    } catch (error) {
      console.error("Error adding member:", error);
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Nie udało się dodać uczestnika",
      });
    }
  };

  const handleDeleteMember = (memberId: string, memberName: string) => {
    setMemberToDelete({ id: memberId, name: memberName });
    setDeleteModalVisible(true);
  };

  const confirmDeleteMember = async () => {
    if (!memberToDelete) return;

    try {
      Toast.show({
        type: "success",
        text1: "Sukces",
        text2: "Uczestnik został usunięty",
      });

      setDeleteModalVisible(false);
      setMemberToDelete(null);
      fetchData();
    } catch (error) {
      console.error("Error removing member:", error);
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Nie udało się usunąć uczestnika",
      });
    }
  };

  const renderMember = ({ item }: { item: Member }) => (
    <View style={styles.memberItem}>
      <View style={styles.memberInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.first_name?.charAt(0).toUpperCase() ||
              item.nickname.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.memberTextInfo}>
          <Text style={styles.memberName}>
            {item.first_name} {item.last_name}
          </Text>
          <Text style={styles.memberNickname}>@{item.nickname}</Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={() =>
          handleDeleteMember(item.id, `${item.first_name} ${item.last_name}`)
        }
        style={styles.deleteButton}
      >
        <Trash2 color={colors.error} size={18} />
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Ładowanie aktywności...</Text>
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
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ArrowLeft color={colors.primary} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Szczegóły aktywności</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.infoSection}>
            <Text style={styles.label}>Nazwa aktywności</Text>
            <Text style={styles.value}>{activity.title}</Text>
          </View>

          <View style={styles.infoSection}>
            <View style={styles.iconLabel}>
              <Calendar color={colors.textSecondary} size={16} />
              <Text style={styles.label}>Data</Text>
            </View>
            <Text style={styles.value}>{formatDate(activity.date)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.membersHeader}>
            <View style={styles.iconLabel}>
              <Users color={colors.textSecondary} size={20} />
              <Text style={styles.cardTitle}>
                Uczestnicy ({members.length})
              </Text>
            </View>

            <AddMemberButton onMemberAdd={handleAddMember} />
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
            <View>
              <Text style={styles.emptyText}>
                Brak uczestników. Dodaj pierwszego uczestnika.
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push(`/(tabs)/(activities)/${activityId}/edit`)}
        >
          <Edit color={colors.onPrimary} size={18} />
          <Text style={styles.editButtonText}>Edytuj aktywność</Text>
        </TouchableOpacity>
      </ScrollView>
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
      color: colors.textSecondary,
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
    infoSection: {
      marginBottom: 16,
    },
    label: {
      fontSize: 12,
      color: colors.primary,
      marginBottom: 4,
      fontWeight: "500",
    },
    value: {
      fontSize: 16,
      color: colors.text,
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
    memberTextInfo: {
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
    memberName: {
      fontSize: 16,
      color: colors.text,
      fontWeight: "500",
    },
    memberNickname: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
    deleteButton: {
      padding: 8,
      minWidth: 34,
      alignItems: "center",
      justifyContent: "center",
    },
    separator: {
      height: 1,
      backgroundColor: colors.border,
    },
    emptyText: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
      paddingVertical: 24,
    },
    editButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      paddingVertical: 16,
      borderRadius: 8,
      marginBottom: 24,
    },
    editButtonText: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.onPrimary,
    },
  });
