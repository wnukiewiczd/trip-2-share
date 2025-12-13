import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { User as UserIcon } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";
import UserDetailsModal from "@/components/modals/user-details-modal";
import { authStorage } from "@shared/api/utils/auth-storage";
import { User } from "@shared/api/types/users";
import Toast from "react-native-toast-message";

export default function UserCardView() {
    const { colors } = useTheme();
    const styles = makeStyles(colors);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [userData, setUserData] = useState<User>();

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            const email = await authStorage.getEmail();
            const firebase_uid = await authStorage.getFirebaseId();
            if (email && firebase_uid) {
                setUserData({ email, firebase_uid });
            }
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Błąd",
                text2: "Nie udało się pobrać danych użytkownika",
            });
        }
    };

    return (
        <>
            <TouchableOpacity
                style={styles.card}
                onPress={() => setIsModalVisible(true)}
                activeOpacity={0.7}
            >
                <View style={styles.profileContainer}>
                    <View style={[styles.avatar, { backgroundColor: colors.primary + "20" }]}>
                        <UserIcon size={24} color={colors.primary} />
                    </View>
                    <View style={styles.profileInfo}>
                        <Text style={styles.profileEmail} numberOfLines={1}>
                            {userData?.email || "Brak danych"}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>

            <UserDetailsModal
                visible={isModalVisible}
                userData={userData}
                onClose={() => setIsModalVisible(false)}
            />
        </>
    );
}

const makeStyles = (colors: any) =>
    StyleSheet.create({
        card: {
            backgroundColor: colors.background,
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 24,
        },
        profileContainer: {
            flexDirection: "row",
            alignItems: "center",
            gap: 16,
        },
        avatar: {
            width: 48,
            height: 48,
            borderRadius: 24,
            alignItems: "center",
            justifyContent: "center",
        },
        profileInfo: {
            flex: 1,
        },
        profileEmail: {
            fontSize: 16,
            color: colors.text,
            fontWeight: "500",
        },
    });
