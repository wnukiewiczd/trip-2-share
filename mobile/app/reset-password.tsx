import { useTheme } from "@/theme/theme-provider";
import { confirmPasswordReset } from "@shared/api/services/firebase-service";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react-native";
import React, { useEffect, useState } from "react";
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

export default function ResetPassword() {
	const router = useRouter();
	const { colors } = useTheme();
	const params = useLocalSearchParams<{ oobCode?: string }>();
	const oobCode = params.oobCode;
	const styles = makeStyles(colors);

	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		if (!oobCode) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Kod resetowania nie znaleziony. Sprawdź link w mailu.",
			});
			setTimeout(() => {
				router.push("/login");
			}, 1500);
		}
	}, [oobCode, router]);

	const handleResetPassword = async () => {
		if (!password || !confirmPassword) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Wpisz hasło i je potwierdź",
			});
			return;
		}

		if (password !== confirmPassword) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Hasła nie są identyczne",
			});
			return;
		}

		if (password.length < 6) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Hasło musi mieć minimum 6 znaków",
			});
			return;
		}

		if (!oobCode) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Kod resetowania nie znaleziony",
			});
			return;
		}

		setIsLoading(true);
		try {
			await confirmPasswordReset(oobCode, password);

			Toast.show({
				type: "success",
				text1: "Sukces!",
				text2: "Hasło zostało pomyślnie zmienione. Następuje przekierowanie do strony logowania...",
				visibilityTime: 1500,
			});

			setTimeout(() => {
				router.push("/login");
			}, 1500);
		} catch (error: unknown) {
			let errorMessage = "Nie udało się zmienić hasła";

			if (error && typeof error === "object") {
				if ("response" in error) {
					const axiosError = error as any;
					const message = axiosError.response?.data?.message;

					if (message) {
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

	const handleGoToLogin = () => {
		router.push("/login");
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
					<Text style={styles.appTitle}>Zmień hasło</Text>
					<Text style={styles.appSubtitle}>Wpisz nowe hasło</Text>
				</View>

				<View style={styles.formContainer}>
					<View style={styles.inputGroup}>
						<Text style={styles.label}>Nowe hasło</Text>
						<View style={styles.passwordContainer}>
							<TextInput
								style={styles.passwordInput}
								value={password}
								onChangeText={setPassword}
								placeholder="••••••••"
								placeholderTextColor={colors.placeholder}
								secureTextEntry={!showPassword}
								autoCapitalize="none"
								autoCorrect={false}
								editable={!isLoading}
							/>
							<TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)} disabled={isLoading}>
								{showPassword ? <EyeOff color={colors.textSecondary} size={20} /> : <Eye color={colors.textSecondary} size={20} />}
							</TouchableOpacity>
						</View>
					</View>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Potwierdź hasło</Text>
						<View style={styles.passwordContainer}>
							<TextInput
								style={styles.passwordInput}
								value={confirmPassword}
								onChangeText={setConfirmPassword}
								placeholder="••••••••"
								placeholderTextColor={colors.placeholder}
								secureTextEntry={!showConfirmPassword}
								autoCapitalize="none"
								autoCorrect={false}
								editable={!isLoading}
							/>
							<TouchableOpacity style={styles.eyeIcon} onPress={() => setShowConfirmPassword(!showConfirmPassword)} disabled={isLoading}>
								{showConfirmPassword ? <EyeOff color={colors.textSecondary} size={20} /> : <Eye color={colors.textSecondary} size={20} />}
							</TouchableOpacity>
						</View>
					</View>

					<TouchableOpacity
						style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
						onPress={handleResetPassword}
						disabled={isLoading}
					>
						{isLoading ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.primaryButtonText}>Zmień hasło</Text>}
					</TouchableOpacity>

					<View style={styles.loginContainer}>
						<Text style={styles.loginText}>Wróć do </Text>
						<TouchableOpacity onPress={handleGoToLogin} disabled={isLoading}>
							<Text style={styles.loginLink}>logowania</Text>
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
			marginBottom: 16,
		},
		label: {
			fontSize: 14,
			fontWeight: "500",
			color: colors.text,
			marginBottom: 8,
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
			marginTop: 24,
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
