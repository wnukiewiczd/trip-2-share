import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  Calendar,
  Users,
  Edit,
  UserPlus,
  Trash2,
} from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";
import AddParticipantButton from "@/components/buttons/add-member-button";
import Toast from "react-native-toast-message";
import {deleteActivity} from "@shared/api/services/activity-service";
import DeleteConfirmationModal from "@components/modals/delete-confirmation-modal";

interface Participant {
  id: string;
  name: string;
}

export default function ActivityDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const { colors } = useTheme();
  const styles = makeStyles(colors);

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

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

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

  const handleDeleteActivity = async () => {
      try {
          await deleteActivity(activityData.id);
          Toast.show({
              type: "success",
              text1: "Sukces",
              text2: "Aktywność została usunięta",
          });
          setDeleteModalVisible(false);
          router.back();
      } catch (error) {
          console.error("Error deleting activity:", error);
          Toast.show({
              type: "error",
              text1: "Błąd",
              text2: "Nie udało się usunąć aktywności",
          });
      }
  };

  const renderParticipant = ({ item }: { item: Participant }) => (
    <View style={styles.participantItem}>
      <View style={styles.participantInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.participantName}>{item.name}</Text>
      </View>

      <TouchableOpacity
        onPress={() => handleDeleteParticipant(item.id)}
        style={styles.deleteButton}
      >
        <Trash2 color="#EF4444" size={18} />
      </TouchableOpacity>
    </View>
  );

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
          <TouchableOpacity onPress={() => setDeleteModalVisible(true)} style={styles.headerDeleteButton}>
              <Text style={styles.headerDeleteButtonText}>Usuń</Text>
          </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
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

        <View style={styles.card}>
          <View style={styles.participantsHeader}>
            <View style={styles.iconLabel}>
              <Users color="#6B7280" size={20} />
              <Text style={styles.cardTitle}>
                Uczestnicy ({participants.length})
              </Text>
            </View>

            <AddParticipantButton onMemberAdd={handleAddParticipant} />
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
            <Text style={styles.emptyText}>
              Brak uczestników. Dodaj pierwszego uczestnika.
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => console.log("Edit activity")}
        >
          <Edit color="#FFFFFF" size={18} />
          <Text style={styles.editButtonText}>Edytuj aktywność</Text>
        </TouchableOpacity>
      </ScrollView>
      <DeleteConfirmationModal
          visible={deleteModalVisible}
          title="Usuń aktywność"
          message="Czy na pewno chcesz usunąć tę aktywność? Zostaną usunięte również wszystkie powiązane paragony. Ta operacja jest nieodwracalna."
          onConfirm={handleDeleteActivity}
          onCancel={() => setDeleteModalVisible(false)}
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
      backgroundColor: colors.primary,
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
      backgroundColor: colors.primary,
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
      color: colors.text,
    },
    deleteButton: {
      padding: 8,
    },
    separator: {
      height: 1,
      backgroundColor: colors.border,
    },
    emptyText: {
      fontSize: 14,
      color: colors.secondary,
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
      color: "#FFFFFF",
    },
  });
