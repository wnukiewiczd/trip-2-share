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
  ActivityIndicator,
  Image,
} from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/theme/theme-provider";
import Toast from "react-native-toast-message";
import GoogleSignInButton from "@/components/buttons/googleSignInButton";
import AppleSignInButton from "@/components/buttons/appleSignInButton";
import RegisterModal from "@/components/modals/RegisterModal";

const API_URL = "http://localhost:8000";

export default function Login() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);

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
    console.log("Google Sign In clicked");
  };

  const handleAppleSignIn = () => {
    console.log("Apple Sign In clicked");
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

      <RegisterModal
        visible={isRegisterDialogOpen}
        onClose={() => setIsRegisterDialogOpen(false)}
      />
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
  });
