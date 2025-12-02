import { useTheme } from "@/theme/theme-provider";
import { passwordReset } from "@shared/api/services/firebase-service";
import { useRouter } from "expo-router";
import { ArrowLeft, Lock } from "lucide-react-native";
import React, { useState } from "react";
import {
	ActivityIndicator,
	KeyboardAvoidingView,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import Toast from "react-native-toast-message";

export default function ForgotPassword() {
	const router = useRouter();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [email, setEmail] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	const handleResetPassword = async () => {
		if (!email) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Wpisz swój adres email",
			});
			return;
		}

		setIsLoading(true);
		try {
			await passwordReset(email.trim());

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Email do resetowania hasła został wysłany. Sprawdź swoją skrzynkę.",
				visibilityTime: 4000,
			});

			setTimeout(() => {
				router.push("/login");
			}, 2000);
		} catch (error: unknown) {
			let errorMessage = "Nie udało się wysłać emaila resetującego";

			if (error && typeof error === "object") {
				if ("response" in error) {
					const axiosError = error as any;
					const status = axiosError.response?.status;
					const message = axiosError.response?.data?.message;

					if (status === 404) {
						errorMessage = "Użytkownik z tym emailem nie został znaleziony";
					} else if (message) {
						errorMessage = message;
					}
				} else if ("message" in error) {
					const err = error as any;
					errorMessage = err.message;
				}
			}

			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: errorMessage,
				visibilityTime: 4000,
			});
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
			<ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
				<TouchableOpacity style={styles.backButton} onPress={() => router.back()} disabled={isLoading}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>

				<View style={styles.logoContainer}>
					<View style={styles.iconContainer}>
						<Lock color={colors.primary} size={48} />
					</View>
					<Text style={styles.appTitle}>Resetuj hasło</Text>
					<Text style={styles.appSubtitle}>Podaj swój adres email</Text>
				</View>

				<View style={styles.formContainer}>
					<View style={styles.inputGroup}>
						<Text style={styles.label}>Email</Text>
						<TextInput
							style={styles.input}
							value={email}
							onChangeText={setEmail}
							placeholder="Adres e-mail"
							placeholderTextColor={colors.placeholder}
							keyboardType="email-address"
							autoCapitalize="none"
							autoCorrect={false}
							editable={!isLoading}
						/>
					</View>

					<Text style={styles.infoText}>Wyślemy Ci link do resetowania hasła. Kliknij w niego, aby ustawić nowe hasło.</Text>

					<TouchableOpacity
						style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
						onPress={handleResetPassword}
						disabled={isLoading}
					>
						{isLoading ? (
							<ActivityIndicator color={colors.onPrimary} />
						) : (
							<Text style={styles.primaryButtonText}>Wyślij link resetujący</Text>
						)}
					</TouchableOpacity>

					<View style={styles.loginContainer}>
						<Text style={styles.loginText}>Pamiętasz hasło? </Text>
						<TouchableOpacity onPress={() => router.push("/login")} disabled={isLoading}>
							<Text style={styles.loginLink}>Zaloguj się</Text>
						</TouchableOpacity>
					</View>
				</View>
			</ScrollView>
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
		backButton: {
			position: "absolute",
			top: 60,
			left: 24,
			zIndex: 10,
			padding: 4,
		},
		logoContainer: {
			alignItems: "center",
			marginBottom: 48,
			marginTop: 40,
		},
		iconContainer: {
			marginBottom: 16,
			padding: 16,
			backgroundColor: `${colors.primary}15`,
			borderRadius: 12,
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
			marginBottom: 24,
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
		infoText: {
			fontSize: 14,
			color: colors.textSecondary,
			marginBottom: 24,
			lineHeight: 20,
			textAlign: "center",
		},
		primaryButton: {
			height: 48,
			backgroundColor: colors.primary,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
			marginBottom: 24,
		},
		primaryButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		buttonDisabled: {
			opacity: 0.6,
		},
		loginContainer: {
			flexDirection: "row",
			justifyContent: "center",
		},
		loginText: {
			fontSize: 14,
			color: colors.text,
		},
		loginLink: {
			fontSize: 14,
			color: colors.primary,
			fontWeight: "600",
		},
	});
