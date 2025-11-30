import AppleButton from "@/components/buttons/apple-button";
import GoogleButton from "@/components/buttons/google-button";
import { useTheme } from "@/theme/theme-provider";
import { signIn } from "@shared/api/services/firebase-service";
import { useGoogleAuth } from "@shared/api/services/google-auth-service";
import { useRouter } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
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

export default function Login() {
	const router = useRouter();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const { handleGoogleSignIn: googleSignIn, loading: googleLoading } = useGoogleAuth();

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
			await signIn({
				email: email.trim(),
				password: password,
			});

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Zalogowano pomyślnie!",
			});

			setTimeout(() => {
				router.push("/(tabs)");
			}, 500);
		} catch (error: unknown) {
			if (error && typeof error === "object" && "response" in error && "config" in error) {
				const axiosError = error as any;
				const status = axiosError.response?.status;
				const message = axiosError.response?.data?.message || "";
				const data = axiosError.response?.data?.data;

				if (status === 403 && data?.requiresVerification) {
					Toast.show({
						type: "error",
						text1: "Email nie zweryfikowany",
						text2: "Sprawdź swoją skrzynkę email i kliknij na link weryfikacyjny",
						visibilityTime: 5000,
					});

					setTimeout(() => {
						router.push({
							pathname: "/verify-email-prompt",
							params: { email: data?.email || email },
						});
					}, 1500);
				} else if (status === 401 || message === "INVALID_LOGIN_CREDENTIALS") {
					Toast.show({
						type: "error",
						text1: "Błąd logowania",
						text2: "Nieprawidłowy email lub hasło",
						visibilityTime: 4000,
					});
				} else if (message === "INVALID_EMAIL") {
					Toast.show({
						type: "error",
						text1: "Błędny email",
						text2: "Wpisz prawidłowy adres email",
						visibilityTime: 4000,
					});
				} else {
					Toast.show({
						type: "error",
						text1: "Błąd logowania",
						text2: message || "Nie udało się zalogować",
						visibilityTime: 4000,
					});
				}
			} else if (error instanceof Error) {
				Toast.show({
					type: "error",
					text1: "Błąd logowania",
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

	const handleGoogleClick = async () => {
		try {
			await googleSignIn();
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Logowanie z Google nie powiodło się",
			});
		}
	};

	const handleAppleSignIn = () => {
		Toast.show({
			type: "info",
			text1: "Wkrótce dostępne",
			text2: "Logowanie przez Apple jest aktualnie wdrażane",
		});
	};

	return (
		<KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
			<ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
				<View style={styles.logoContainer}>
					<Image source={require("@/assets/images/playstore_notext.png")} style={styles.logoImage} resizeMode="contain" />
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
							placeholder="Adres e-mail"
							placeholderTextColor={colors.placeholder}
							keyboardType="email-address"
							autoCapitalize="none"
							autoCorrect={false}
							editable={!isLoading && !googleLoading}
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
								editable={!isLoading && !googleLoading}
							/>
							<TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)} disabled={isLoading || googleLoading}>
								{showPassword ? <EyeOff color={colors.textSecondary} size={20} /> : <Eye color={colors.textSecondary} size={20} />}
							</TouchableOpacity>
						</View>
					</View>

					<TouchableOpacity
						style={[styles.primaryButton, (isLoading || googleLoading) && styles.buttonDisabled]}
						onPress={handleLogin}
						disabled={isLoading || googleLoading}
					>
						{isLoading ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.primaryButtonText}>Zaloguj się</Text>}
					</TouchableOpacity>

					<View style={styles.linksContainer}>
						<TouchableOpacity onPress={() => router.push("/forgot-password")} disabled={isLoading || googleLoading}>
							<Text style={styles.forgotPasswordLink}>Zapomniałeś hasła?</Text>
						</TouchableOpacity>
					</View>

					<View style={styles.signupContainer}>
						<Text style={styles.signupText}>Nie masz konta? </Text>
						<TouchableOpacity onPress={() => router.push("/register")} disabled={isLoading || googleLoading}>
							<Text style={styles.signupLink}>Zarejestruj się</Text>
						</TouchableOpacity>
					</View>

					<View style={styles.dividerContainer}>
						<View style={styles.dividerLine} />
						<Text style={styles.dividerText}>lub</Text>
						<View style={styles.dividerLine} />
					</View>

					<GoogleButton text="Zaloguj się przez Google" onClick={handleGoogleClick} disabled={googleLoading || isLoading} />
					<AppleButton text="Zaloguj się przez Apple" onClick={handleAppleSignIn} disabled={isLoading || googleLoading} />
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
		signupContainer: {
			flexDirection: "row",
			justifyContent: "center",
			marginTop: 16,
		},
		signupText: {
			fontSize: 14,
			color: colors.text,
		},
		signupLink: {
			fontSize: 14,
			color: colors.primary,
			fontWeight: "600",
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
		linksContainer: {
			alignItems: "center",
			marginTop: 12,
			marginBottom: 16,
		},
		forgotPasswordLink: {
			fontSize: 14,
			color: colors.primary,
			fontWeight: "500",
			textDecorationLine: "underline",
		},
	});
