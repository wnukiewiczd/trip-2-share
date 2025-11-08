import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { useTheme } from "@/theme/theme-provider";
import AddParticipantButton from "@/components/buttons/add-participant-button";
import {
  getActivity,
  createMember,
  updateActivity,
  type Activity,
  type Member,
} from "@shared/api/services/activity-service";

interface Participant {
  id: string;
  firstName: string;
  lastName: string;
  nickname: string;
}

export default function WhoAreYou() {
  const router = useRouter();
  const { activityId } = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [activityName, setActivityName] = useState("");
  const [activityDate, setActivityDate] = useState<string>("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [memberIds, setMemberIds] = useState<string[]>([]);

  useEffect(() => {
    fetchActivityData();
  }, [activityId]);

  const fetchActivityData = async () => {
    if (!activityId || typeof activityId !== "string") {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Nieprawidłowy ID aktywności",
      });
      router.back();
      return;
    }

    try {
      setLoading(true);
      const activity = await getActivity(activityId);

      setActivityName(activity.title || "Nieznana aktywność");
      setActivityDate(activity.date);

      if (activity.members && Array.isArray(activity.members)) {
        const loadedParticipants: Participant[] = activity.members.map(
          (member) => ({
            id: member.id.toString(),
            firstName: member.first_name || "",
            lastName: member.last_name || "",
            nickname: member.nickname || `user_${member.id}`,
          })
        );

        setParticipants(loadedParticipants);

        const ids = activity.members.map((m) => m.id.toString());
        setMemberIds(ids);
      } else {
        setParticipants([]);
        setMemberIds([]);
      }
    } catch (error) {
      console.error("Error fetching activity:", error);
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Nie udało się pobrać danych aktywności",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectParticipant = (participantId: string) => {
    router.push(`/(tabs)/(activities)/${activityId}/receipts`);
  };

  const handleAddParticipant = async (
    firstName: string,
    lastName: string,
    nickname: string
  ) => {
    if (!activityId || typeof activityId !== "string") return;

    try {
      const newMember = await createMember({
        first_name: firstName,
        last_name: lastName,
        nickname: nickname,
      });

      console.log("Created member:", newMember);

      const updatedMemberIds = [...memberIds, newMember.id];

      await updateActivity(activityId, {
        title: activityName,
        date: activityDate,
        members_ids: updatedMemberIds,
      });

      console.log("Activity updated with new member");

      const newParticipant: Participant = {
        id: newMember.id,
        firstName,
        lastName,
        nickname,
      };
      setParticipants([...participants, newParticipant]);
      setMemberIds(updatedMemberIds);

      Toast.show({
        type: "success",
        text1: "Sukces",
        text2: "Dodano uczestnika",
      });
    } catch (error) {
      console.error("Error adding participant:", error);
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Nie udało się dodać uczestnika",
      });
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Ładowanie uczestników...</Text>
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
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Kim jesteś?</Text>
          <Text style={styles.headerSubtitle}>{activityName}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.description}>
          Wybierz swoje imię z listy uczestników
        </Text>

        {participants.length > 0 ? (
          <View style={styles.participantsGrid}>
            {participants.map((participant) => (
              <TouchableOpacity
                key={participant.id}
                style={styles.participantCard}
                onPress={() => handleSelectParticipant(participant.id)}
                activeOpacity={0.7}
              >
                <View style={styles.participantAvatar}>
                  <Text style={styles.participantAvatarText}>
                    {participant.nickname.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.participantCardName}>
                  {participant.firstName} {participant.lastName}
                </Text>
                <Text style={styles.participantNickname}>
                  @{participant.nickname}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              Brak uczestników w tej aktywności
            </Text>
          </View>
        )}

        <AddParticipantButton onParticipantAdd={handleAddParticipant} />

        <Text style={styles.helperText}>
          Nie ma Cię na liście? Dodaj siebie jako uczestnika
        </Text>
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
      color: colors.secondary,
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
    participantNickname: {
      fontSize: 12,
      color: colors.secondary,
      marginTop: 4,
    },
    emptyState: {
      paddingVertical: 48,
      alignItems: "center",
    },
    emptyText: {
      fontSize: 14,
      color: colors.secondary,
      textAlign: "center",
    },
    helperText: {
      fontSize: 14,
      color: colors.secondary,
      textAlign: "center",
      marginBottom: 24,
    },
  });
