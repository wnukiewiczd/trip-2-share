import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
  ActivityIndicator,
} from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";
import Toast from "react-native-toast-message";

const API_URL = "http://localhost:8000";

interface RegisterModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function RegisterModal({
  visible,
  onClose,
}: RegisterModalProps) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] =
    useState(false);
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);

  const handleRegisterSubmit = async () => {
    if (!registerEmail || !registerPassword || !registerConfirmPassword) {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Wypełnij wszystkie pola",
      });
      return;
    }

    if (registerPassword !== registerConfirmPassword) {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Hasła nie są identyczne!",
      });
      return;
    }

    if (registerPassword.length < 6) {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Hasło musi mieć minimum 6 znaków",
      });
      return;
    }

    setIsRegisterLoading(true);
    try {
      const response = await fetch(`${API_URL}/firebase/signup/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: registerEmail.trim(),
          password: registerPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Sukces",
          text2: "Konto zostało utworzone!",
        });
        handleCloseRegisterDialog();
      } else {
        Toast.show({
          type: "error",
          text1: "Błąd rejestracji",
          text2: data.detail || "Nie udało się utworzyć konta",
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Błąd połączenia z serwerem",
      });
      console.error("Registration error:", error);
    } finally {
      setIsRegisterLoading(false);
    }
  };

  const handleCloseRegisterDialog = () => {
    setRegisterEmail("");
    setRegisterPassword("");
    setRegisterConfirmPassword("");
    setShowRegisterPassword(false);
    setShowRegisterConfirmPassword(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleCloseRegisterDialog}
    >
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}
        >
          <ScrollView
            contentContainerStyle={styles.modalContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Rejestracja</Text>
              <TouchableOpacity
                onPress={handleCloseRegisterDialog}
                style={styles.closeButton}
                disabled={isRegisterLoading}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={registerEmail}
                onChangeText={setRegisterEmail}
                placeholder="jan@example.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isRegisterLoading}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Hasło</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  value={registerPassword}
                  onChangeText={setRegisterPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showRegisterPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isRegisterLoading}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowRegisterPassword(!showRegisterPassword)}
                  disabled={isRegisterLoading}
                >
                  {showRegisterPassword ? (
                    <EyeOff color="#6B7280" size={20} />
                  ) : (
                    <Eye color="#6B7280" size={20} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Potwierdź hasło</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  value={registerConfirmPassword}
                  onChangeText={setRegisterConfirmPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showRegisterConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isRegisterLoading}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() =>
                    setShowRegisterConfirmPassword(!showRegisterConfirmPassword)
                  }
                  disabled={isRegisterLoading}
                >
                  {showRegisterConfirmPassword ? (
                    <EyeOff color="#6B7280" size={20} />
                  ) : (
                    <Eye color="#6B7280" size={20} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.primaryButton,
                isRegisterLoading && styles.buttonDisabled,
              ]}
              onPress={handleRegisterSubmit}
              disabled={isRegisterLoading}
            >
              {isRegisterLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryButtonText}>Zarejestruj się</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const makeStyles = (colors: any) =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-end",
    },
    modalContainer: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: "90%",
    },
    modalContent: {
      padding: 24,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 24,
    },
    modalTitle: {
      fontSize: 24,
      fontWeight: "bold",
      color: colors.text,
    },
    closeButton: {
      padding: 4,
    },
    closeButtonText: {
      fontSize: 24,
      color: colors.secondary,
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
    passwordContainer: {
      position: "relative",
      flexDirection: "row",
      alignItems: "center",
    },
    passwordInput: {
      flex: 1,
      height: 48,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingRight: 48,
      fontSize: 16,
      color: colors.text,
      backgroundColor: colors.background,
    },
    eyeIcon: {
      position: "absolute",
      right: 16,
      padding: 4,
    },
    primaryButton: {
      height: 48,
      backgroundColor: colors.primary,
      borderRadius: 8,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 8,
    },
    primaryButtonText: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.onPrimary,
    },
    buttonDisabled: {
      opacity: 0.6,
    },
  });
