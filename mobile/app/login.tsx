import { useAuth } from "@/auth/auth-provider";
import GoogleButton from "@/components/buttons/google-button";
import { useTheme } from "@/theme/theme-provider";
import { signInWithEmailAndPassword } from "@shared/api/services/firebase-service";
import { useGoogleAuth } from "@shared/hooks/useGoogleAuth.native";
import { useRouter } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
	ActivityIndicator,
	Image,
	KeyboardAvoidingView,
	Linking,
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
	const { logInAuth } = useAuth();

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const { googleSignIn, loading: googleLoading } = useGoogleAuth();

	useEffect(() => {
		const handleDeepLink = (event: { url: string }) => {
			handleUrl(event.url);
		};

		const handleUrl = (url: string | null) => {
			if (!url) return;

			try {
				if (url.includes("verified=true")) {
					Toast.show({
						type: "success",
						text1: "Konto zweryfikowane",
						text2: "Możesz się teraz zalogować.",
						visibilityTime: 5000,
					});
				}
			} catch (e) {
				console.log("Błąd parsowania URL:", e);
			}
		};

		Linking.getInitialURL().then((url) => {
			handleUrl(url);
		});

		const subscription = Linking.addEventListener("url", handleDeepLink);

		return () => {
			subscription.remove();
		};
	}, []);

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
			const response = await signInWithEmailAndPassword({
				email: email.trim(),
				password: password,
			});

			if (!response) {
				throw {
					response: {
						status: 403,
						data: { message: "Account not verified" },
					},
				};
			}

			const respArgs = response as any;

			if (respArgs?.status && respArgs.status >= 400) {
				throw {
					response: respArgs,
					config: {},
				};
			}

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Zalogowano pomyślnie!",
			});

			setTimeout(() => {
				logInAuth();
				router.push("/(tabs)");
			}, 500);
		} catch (error: unknown) {
			if (error && typeof error === "object" && "response" in error) {
				const axiosError = error as any;

				const status = axiosError.response?.status;
				const message = axiosError.response?.data?.message || "";
				const responseData = axiosError.response?.data?.data || axiosError.response?.data;

				if (status === 403) {
					Toast.show({
						type: "info",
						text1: "Weryfikacja wymagana",
						text2: "Musisz najpierw zweryfikować konto na mailu, aby móc się zalogować.",
						visibilityTime: 5000,
					});

					router.push({
						pathname: "/email-sent",
						params: { email: responseData?.email || email },
					});

					return;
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

			Toast.show({
				type: "success",
				text1: "Zalogowano!",
				text2: "Witaj w Trip2Share",
			});

			setTimeout(() => {
				logInAuth();
				router.push("/(tabs)");
			}, 500);
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: error instanceof Error ? error.message : "Logowanie z Google nie powiodło się",
			});
		}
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

					<GoogleButton text="Zaloguj się przez Google" onClick={handleGoogleClick} disabled={isLoading || googleLoading} />

					<View style={styles.linksContainer}>
						<TouchableOpacity onPress={() => router.push("/forgot-password")} disabled={isLoading || googleLoading}>
							<Text style={styles.link}>Zapomniałeś hasła?</Text>
						</TouchableOpacity>
						<View style={styles.separator} />
						<TouchableOpacity onPress={() => router.push("/register")} disabled={isLoading || googleLoading}>
							<Text style={styles.link}>Załóż konto</Text>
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
		logoContainer: {
			alignItems: "center",
			marginBottom: 48,
		},
		logoImage: {
			width: 100,
			height: 100,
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
			marginTop: 24,
			marginBottom: 12,
		},
		primaryButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		buttonDisabled: {
			opacity: 0.6,
		},
		linksContainer: {
			flexDirection: "row",
			justifyContent: "center",
			alignItems: "center",
			marginTop: 24,
			gap: 12,
		},
		link: {
			fontSize: 14,
			color: colors.primary,
			fontWeight: "600",
		},
		separator: {
			width: 1,
			height: 16,
			backgroundColor: colors.border,
		},
	});
