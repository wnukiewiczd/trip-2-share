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
  Image,
} from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/theme/theme-provider";
import Toast from "react-native-toast-message";
import GoogleSignInButton from "@/components/buttons/GoogleSignInButton";
import AppleSignInButton from "@/components/buttons/AppleSignInButton";

const API_URL = "http://localhost:8000"; // Zmień na właściwy URL backendu

export default function Login() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);

  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] =
    useState(false);
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Wypełnij wszystkie pola",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/firebase/signin/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Toast.show({
          type: "success",
          text1: "Sukces",
          text2: "Zalogowano pomyślnie!",
        });
        setTimeout(() => {
          router.push("/(tabs)");
        }, 500);
      } else {
        Toast.show({
          type: "error",
          text1: "Błąd logowania",
          text2: data.detail || "Nieprawidłowe dane",
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Błąd połączenia z serwerem",
      });
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    // TODO: Implementacja logowania przez Google
    console.log("Google Sign In clicked");
  };

  const handleAppleSignIn = () => {
    // TODO: Implementacja logowania przez Apple
    console.log("Apple Sign In clicked");
  };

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
    setIsRegisterDialogOpen(false);
    //setRegisterName("");
    setRegisterEmail("");
    setRegisterPassword("");
    setRegisterConfirmPassword("");
    setShowRegisterPassword(false);
    setShowRegisterConfirmPassword(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Image
            source={require("@/assets/images/playstore_notext.png")}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.appTitle}>Trip2Share</Text>
          <Text style={styles.appSubtitle}>Dziel się podróżami i kosztami</Text>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="jan@example.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Hasło</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? (
                  <EyeOff color="#6B7280" size={20} />
                ) : (
                  <Eye color="#6B7280" size={20} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>Zaloguj się</Text>
            )}
          </TouchableOpacity>

          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>lub</Text>
            <View style={styles.dividerLine} />
          </View>

          <GoogleSignInButton
            onClick={handleGoogleSignIn}
            disabled={isLoading}
          />
          <AppleSignInButton onClick={handleAppleSignIn} disabled={isLoading} />

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Nie masz konta? </Text>
            <TouchableOpacity
              onPress={() => setIsRegisterDialogOpen(true)}
              disabled={isLoading}
            >
              <Text style={styles.registerLink}>Zarejestruj się</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={isRegisterDialogOpen}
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
                    onPress={() =>
                      setShowRegisterPassword(!showRegisterPassword)
                    }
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
                      setShowRegisterConfirmPassword(
                        !showRegisterConfirmPassword
                      )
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
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: "center",
      padding: 24,
    },
    logoContainer: {
      alignItems: "center",
      marginBottom: 48,
    },
    logoImage: {
      width: 96,
      height: 96,
      marginBottom: 16,
    },
    appTitle: {
      fontSize: 32,
      fontWeight: "bold",
      color: colors.text,
      marginBottom: 8,
    },
    appSubtitle: {
      fontSize: 16,
      color: colors.primary,
    },
    formContainer: {
      width: "100%",
      maxWidth: 400,
      alignSelf: "center",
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
    dividerContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginVertical: 24,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border,
    },
    dividerText: {
      marginHorizontal: 16,
      fontSize: 14,
      color: colors.text,
      opacity: 0.6,
    },
    registerContainer: {
      flexDirection: "row",
      justifyContent: "center",
      marginTop: 24,
    },
    registerText: {
      fontSize: 14,
      color: colors.text,
    },
    registerLink: {
      fontSize: 14,
      color: colors.primary,
      fontWeight: "600",
    },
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
  });
