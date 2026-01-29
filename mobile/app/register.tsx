import { useTheme } from "@/theme/theme-provider";
import { signUpWithEmailAndPassword } from "@shared/api/services/firebase-service";
import { useRouter } from "expo-router";
import { ArrowLeft, Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import {
	ActivityIndicator,
	Image,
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

export default function Register() {
	const router = useRouter();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const handleRegister = async () => {
		if (!name || !email || !password || !confirmPassword) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Wypełnij wszystkie pola",
			});
			return;
		}

		if (password !== confirmPassword) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Hasła nie są identyczne!",
			});
			return;
		}

		if (password.length < 12) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Hasło musi mieć minimum 12 znaków",
			});
			return;
		}

		setIsLoading(true);
		try {
			await signUpWithEmailAndPassword({
				email: email.trim(),
				password: password,
				name: name.trim(),
			});

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Sprawdź swoją skrzynkę email, aby zweryfikować konto.",
			});

			setTimeout(() => {
				router.push({
					pathname: "/email-sent",
					params: { email: email.trim() },
				});
			}, 1000);
		} catch (error: unknown) {
			if (error && typeof error === "object" && "response" in error && "config" in error) {
				const axiosError = error as any;
				const message = axiosError.response?.data?.message || "";

				if (message === "INVALID_EMAIL") {
					Toast.show({
						type: "error",
						text1: "Niepoprawny adres email",
						text2: "Wpisz prawidłowy adres email",
						visibilityTime: 4000,
					});
				} else if (message === "EMAIL_EXISTS" || axiosError.response?.status === 409) {
					Toast.show({
						type: "error",
						text1: "Email już istnieje",
						text2: "Użyj innego adresu email lub przejdź do logowania",
						visibilityTime: 4000,
					});
				} else if (message === "WEAK_PASSWORD") {
					Toast.show({
						type: "error",
						text1: "Słabe hasło",
						text2: "Hasło jest za słabe. Spróbuj innego",
						visibilityTime: 4000,
					});
				} else {
					const errorMessage = message || "Błąd rejestracji";
					Toast.show({
						type: "error",
						text1: "Błąd rejestracji",
						text2: errorMessage,
						visibilityTime: 4000,
					});
				}
			} else if (error instanceof Error) {
				Toast.show({
					type: "error",
					text1: "Błąd rejestracji",
					text2: error.message,
				});
			} else {
				Toast.show({
					type: "error",
					text1: "Błąd",
					text2: "Nieznany błąd",
				});
			}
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
					<Image source={require("@/assets/images/playstore_notext.png")} style={styles.logoImage} resizeMode="contain" />
					<Text style={styles.appTitle}>Rejestracja</Text>
					<Text style={styles.appSubtitle}>Utwórz nowe konto</Text>
				</View>

				<View style={styles.formContainer}>
					<View style={styles.inputGroup}>
						<Text style={styles.label}>Twoja nazwa wyświetlana</Text>
						<TextInput
							style={styles.input}
							value={name}
							onChangeText={setName}
							placeholder="Wpisz nazwę (np. Twoje imię)"
							placeholderTextColor={colors.placeholder}
							autoCapitalize="words"
							autoCorrect={false}
							editable={!isLoading}
						/>
					</View>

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

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Hasło</Text>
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
						onPress={handleRegister}
						disabled={isLoading}
					>
						{isLoading ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.primaryButtonText}>Zarejestruj się</Text>}
					</TouchableOpacity>

					<View style={styles.loginContainer}>
						<Text style={styles.loginText}>Masz już konto? </Text>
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
		loginContainer: {
			flexDirection: "row",
			justifyContent: "center",
			marginTop: 24,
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
