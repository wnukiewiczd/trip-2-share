import React, { useState } from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { LogOut } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/theme/theme-provider";
import { useAuth } from "@/auth/auth-provider";
import ConfirmationModal from "@/components/modals/confirmation-modal";
import { authStorage } from "@shared/api/utils/auth-storage";
import { logout } from "@shared/api/services/firebase-service";
import Toast from "react-native-toast-message";

export default function LogoutButton() {
    const router = useRouter();
    const { colors } = useTheme();
    const styles = makeStyles(colors);
    const { logOutAuth } = useAuth();
    const [isModalVisible, setIsModalVisible] = useState(false);

    const handleLogout = async () => {
        try {
            const currentUserFirebaseId = await authStorage.getFirebaseId();

            if (currentUserFirebaseId) {
                await logout(currentUserFirebaseId);
            }
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Błąd",
                text2: "Nie udało się wylogować",
            });
        } finally {
            await authStorage.clearCurrentUserCredentials();
            logOutAuth();
            router.replace("/login");
            Toast.show({
                type: "success",
                text1: "Sukces",
                text2: "Pomyślnie wylogowano!",
            });
        }
    };

    return (
        <>
            <TouchableOpacity
                style={styles.logoutButton}
                onPress={() => setIsModalVisible(true)}
            >
                <LogOut size={20} color={colors.danger} />
                <Text style={styles.logoutText}>Wyloguj się</Text>
            </TouchableOpacity>

            <ConfirmationModal
                visible={isModalVisible}
                type="danger"
                title="Wylogowanie"
                message="Czy na pewno chcesz się wylogować?"
                confirmText="Wyloguj się"
                cancelText="Anuluj"
                onConfirm={handleLogout}
                onCancel={() => setIsModalVisible(false)}
            />
        </>
    );
}

const makeStyles = (colors: any) =>
    StyleSheet.create({
        logoutButton: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            backgroundColor: colors.background,
            paddingVertical: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.danger + "40",
            marginBottom: 24,
        },
        logoutText: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.danger,
        },
    });
