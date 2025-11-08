import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, Edit2, Trash2, Calendar } from "lucide-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import Toast from "react-native-toast-message";
import { useTheme } from "@/theme/theme-provider";
import AddParticipantButton from "@/components/buttons/add-participant-button";
import ParticipantModal from "@/components/modals/participant-modal";
import {
  createMember,
  createActivity,
} from "@shared/api/services/activity-service";

interface Participant {
  id: string;
  firstName: string;
  lastName: string;
  nickname: string;
}

export default function CreateActivity() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [activityName, setActivityName] = useState("");
  const [activityDate, setActivityDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [editingParticipant, setEditingParticipant] =
    useState<Participant | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleAddParticipant = (
    firstName: string,
    lastName: string,
    nickname: string
  ) => {
    const newParticipant: Participant = {
      id: Date.now().toString(),
      firstName,
      lastName,
      nickname,
    };
    setParticipants([...participants, newParticipant]);
  };

  const handleEditParticipant = (
    firstName: string,
    lastName: string,
    nickname: string
  ) => {
    if (editingParticipant) {
      setParticipants(
        participants.map((p) =>
          p.id === editingParticipant.id
            ? { ...p, firstName, lastName, nickname }
            : p
        )
      );
      setEditingParticipant(null);
    }
  };

  const handleDeleteParticipant = (id: string) => {
    Alert.alert(
      "Usuń uczestnika",
      "Czy na pewno chcesz usunąć tego uczestnika?",
      [
        { text: "Anuluj", style: "cancel" },
        {
          text: "Usuń",
          style: "destructive",
          onPress: () => {
            setParticipants(participants.filter((p) => p.id !== id));
          },
        },
      ]
    );
  };

  const startParticipantEdit = (participant: Participant) => {
    setEditingParticipant(participant);
  };

  const handleCreate = async () => {
    if (!activityName.trim() || participants.length === 0) {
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

      for (const participant of participants) {
        try {
          const createdMember = await createMember({
            first_name: participant.firstName,
            last_name: participant.lastName,
            nickname: participant.nickname,
          });
          memberIds.push(createdMember.id);
        } catch (error) {
          console.error("Error creating member:", error);
          Toast.show({
            type: "error",
            text1: "Błąd",
            text2: `Nie udało się utworzyć uczestnika: ${participant.nickname}`,
          });
          setIsCreating(false);
          return;
        }
      }

      const activityData = {
        title: activityName.trim(),
        date: activityDate.toISOString(),
        members_ids: memberIds,
      };

      const createdActivity = await createActivity(activityData);

      Toast.show({
        type: "success",
        text1: "Sukces",
        text2: "Aktywność została utworzona!",
      });

      router.replace(`/(tabs)/(activities)/${createdActivity.id}`);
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

  const isFormValid = activityName.trim() && participants.length > 0;

  const renderParticipant = ({ item }: { item: Participant }) => (
    <View style={styles.participantItem}>
      <View style={styles.participantInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.nickname.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View>
          <Text style={styles.participantName}>
            {item.firstName} {item.lastName}
          </Text>
          <Text style={styles.participantNickname}>@{item.nickname}</Text>
        </View>
      </View>

      <View style={styles.participantActions}>
        <TouchableOpacity
          onPress={() => startParticipantEdit(item)}
          style={styles.actionButton}
        >
          <Edit2 color="#6B7280" size={18} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleDeleteParticipant(item.id)}
          style={styles.actionButton}
        >
          <Trash2 color="#EF4444" size={18} />
        </TouchableOpacity>
      </View>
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
              placeholder="np. Wyjazd na narty"
              placeholderTextColor="#9CA3AF"
              editable={!isCreating}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Data aktywności</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
              disabled={isCreating}
            >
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
        </View>

        <View style={styles.card}>
          <View style={styles.participantsHeader}>
            <Text style={styles.cardTitle}>
              Uczestnicy ({participants.length})
            </Text>
            {!isCreating && (
              <AddParticipantButton onParticipantAdd={handleAddParticipant} />
            )}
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
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Dodaj uczestników aktywności</Text>
            </View>
          )}
        </View>

        {!isFormValid && (
          <View style={styles.validationMessage}>
            <Text style={styles.validationText}>
              Wypełnij wszystkie pola i dodaj co najmniej jednego uczestnika
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.saveButton,
            (!isFormValid || isCreating) && styles.saveButtonDisabled,
          ]}
          onPress={handleCreate}
          disabled={!isFormValid || isCreating}
          activeOpacity={0.7}
        >
          {isCreating ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.saveButtonText}>Utwórz</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <ParticipantModal
        visible={editingParticipant !== null}
        onClose={() => setEditingParticipant(null)}
        onSave={handleEditParticipant}
        title="Edytuj uczestnika"
        initialFirstName={editingParticipant?.firstName}
        initialLastName={editingParticipant?.lastName}
        initialNickname={editingParticipant?.nickname}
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
    participantsHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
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
      color: colors.onPrimary,
    },
    participantName: {
      fontSize: 16,
      color: colors.text,
      fontWeight: "500",
    },
    participantNickname: {
      fontSize: 12,
      color: colors.secondary,
    },
    participantActions: {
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
    validationMessage: {
      backgroundColor: "#FEE2E2",
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: "#EF4444",
    },
    validationText: {
      fontSize: 14,
      color: "#991B1B",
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
