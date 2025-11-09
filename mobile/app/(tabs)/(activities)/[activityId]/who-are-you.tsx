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
import AddMemberButton from "@/components/buttons/add-member-button";
import {
  getActivity,
  createMember,
  updateActivity,
  type Activity,
  type Member,
  type MemberRequest,
  type ActivityRequest,
} from "@shared/api/services/activity-service";

export default function WhoAreYou() {
  const router = useRouter();
  const { activityId } = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [activity, setActivity] = useState<Activity | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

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
      const fetchedActivity = await getActivity(activityId);

      setActivity(fetchedActivity);
      setMembers(fetchedActivity.members || []);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Nie udało się pobrać danych aktywności",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMember = (memberId: string) => {
    router.push(`/(tabs)/(activities)/${activityId}/receipts`);
  };

  const handleAddMember = async (
    firstName: string,
    lastName: string,
    nickname: string
  ) => {
    if (!activityId || typeof activityId !== "string" || !activity) return;

    try {
      const newMember = await createMember({
        first_name: firstName,
        last_name: lastName,
        nickname: nickname,
      });

      const updatedMemberIds = [...members.map((m) => m.id), newMember.id];

      await updateActivity(activityId, {
        title: activity.title,
        date: activity.date,
        members_ids: updatedMemberIds,
      });

      setMembers([...members, newMember]);

      Toast.show({
        type: "success",
        text1: "Sukces",
        text2: "Dodano uczestnika",
      });
    } catch (error) {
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

  if (!activity) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.emptyText}>Nie znaleziono aktywności</Text>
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
          <Text style={styles.headerSubtitle}>{activity.title}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.description}>
          Wybierz swoje imię z listy uczestników
        </Text>

        {members.length > 0 ? (
          <View style={styles.membersGrid}>
            {members.map((member) => (
              <TouchableOpacity
                key={member.id}
                style={styles.memberCard}
                onPress={() => handleSelectMember(member.id)}
                activeOpacity={0.7}
              >
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberAvatarText}>
                    {member.nickname.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.memberCardName}>
                  {member.first_name} {member.last_name}
                </Text>
                <Text style={styles.memberNickname}>@{member.nickname}</Text>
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

        <AddMemberButton onMemberAdd={handleAddMember} />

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
    membersGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      marginBottom: 24,
    },
    memberCard: {
      width: "48%",
      backgroundColor: colors.background,
      borderRadius: 16,
      padding: 20,
      marginBottom: 12,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    memberAvatar: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 12,
    },
    memberAvatarText: {
      fontSize: 24,
      fontWeight: "600",
      color: colors.onPrimary,
    },
    memberCardName: {
      fontSize: 16,
      fontWeight: "500",
      color: colors.text,
      textAlign: "center",
    },
    memberNickname: {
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
