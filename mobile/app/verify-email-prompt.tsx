import { useTheme } from "@/theme/theme-provider";
import { resendVerificationEmail } from "@shared/api/services/firebase-service";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Mail } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

export default function VerifyEmailPrompt() {
	const router = useRouter();
	const { colors } = useTheme();
	const { email } = useLocalSearchParams<{ email: string }>();
	const [isResending, setIsResending] = useState(false);
	const [lastResendTime, setLastResendTime] = useState(0);
	const [cooldownSeconds, setCooldownSeconds] = useState(0);
	const styles = makeStyles(colors);

	useEffect(() => {
		if (cooldownSeconds > 0) {
			const timer = setTimeout(() => {
				setCooldownSeconds(cooldownSeconds - 1);
			}, 1000);
			return () => clearTimeout(timer);
		}
	}, [cooldownSeconds]);

	const handleGoToLogin = () => {
		router.push("/login");
	};

	const handleResendEmail = async () => {
		const now = Date.now();
		const cooldownMs = 60000;

		if (now - lastResendTime < cooldownMs) {
			const remaining = Math.ceil((cooldownMs - (now - lastResendTime)) / 1000);
			Toast.show({
				type: "warning",
				text1: "Czekaj",
				text2: `Możesz wysłać email ponownie za ${remaining}s`,
			});
			return;
		}

		if (!email) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Email nie znaleziony",
			});
			return;
		}

		setIsResending(true);
		try {
			await resendVerificationEmail(email);

			setLastResendTime(now);
			setCooldownSeconds(60);

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Email został wysłany ponownie",
			});
		} catch (error) {
			let errorMessage = "Nie udało się wysłać emaila ponownie";

			if (error && typeof error === "object") {
				if ("response" in error) {
					const axiosError = error as any;
					const status = axiosError.response?.status;
					const message = axiosError.response?.data?.message;

					if (status === 429) {
						errorMessage = message || "Przed kolejnym wysłaniem maila musisz chwilę odczekać";
						setCooldownSeconds(60);
						setLastResendTime(now);
					} else if (status === 404) {
						errorMessage = "Użytkownik nie znaleziony";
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
			});
		} finally {
			setIsResending(false);
		}
	};

	return (
		<ScrollView style={styles.container} contentContainerStyle={styles.content}>
			<TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
				<ArrowLeft color={colors.primary} size={24} />
			</TouchableOpacity>

			<View style={styles.card}>
				<View style={styles.iconContainer}>
					<Mail color={colors.primary} size={64} />
				</View>

				<Text style={styles.title}>Potwierdź swój email</Text>

				<View style={styles.emailBox}>
					<Text style={styles.emailLabel}>Wysłaliśmy link na adres:</Text>
					<Text style={styles.email}>{email}</Text>
				</View>

				<View style={styles.instructionsBox}>
					<Text style={styles.instructionTitle}>Co dalej?</Text>
					<Text style={styles.instruction}>1. Otwórz swoją skrzynkę email</Text>
					<Text style={styles.instruction}>2. Znajdź wiadomość od trip2share</Text>
					<Text style={styles.instruction}>3. Kliknij przycisk &quot;Potwierdź email&quot;</Text>
					<Text style={styles.instruction}>4. Wrócisz do aplikacji i będziesz mógł się zalogować</Text>
				</View>

				<View style={styles.infoBox}>
					<Text style={styles.infoText}>💡 Jeśli nie widzisz emaila, sprawdź folder spam lub poczekaj kilka minut.</Text>
				</View>

				<TouchableOpacity style={styles.primaryButton} onPress={handleGoToLogin}>
					<Text style={styles.primaryButtonText}>Przejdź do logowania</Text>
				</TouchableOpacity>

				<TouchableOpacity
					style={[styles.secondaryButton, (isResending || cooldownSeconds > 0) && styles.secondaryButtonDisabled]}
					onPress={handleResendEmail}
					disabled={isResending || cooldownSeconds > 0}
				>
					<Text style={styles.secondaryButtonText}>
						{isResending ? "Wysyłam..." : cooldownSeconds > 0 ? `Wyślij ponownie za ${cooldownSeconds}s` : "Wyślij email ponownie"}
					</Text>
				</TouchableOpacity>
			</View>
		</ScrollView>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
		content: {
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
		card: {
			backgroundColor: colors.surface,
			borderRadius: 16,
			padding: 24,
			alignItems: "center",
			marginTop: 40,
		},
		iconContainer: {
			marginBottom: 24,
			padding: 16,
			backgroundColor: colors.background,
			borderRadius: 12,
		},
		title: {
			fontSize: 24,
			fontWeight: "bold",
			color: colors.text,
			marginBottom: 24,
			textAlign: "center",
		},
		emailBox: {
			width: "100%",
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 24,
		},
		emailLabel: {
			fontSize: 14,
			color: colors.textSecondary,
			marginBottom: 8,
		},
		email: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.primary,
			textAlign: "center",
		},
		instructionsBox: {
			width: "100%",
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 24,
		},
		instructionTitle: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 12,
		},
		instruction: {
			fontSize: 14,
			color: colors.textSecondary,
			marginBottom: 8,
			lineHeight: 20,
		},
		infoBox: {
			width: "100%",
			backgroundColor: `${colors.primary}15`,
			borderRadius: 12,
			padding: 12,
			marginBottom: 24,
			borderLeftWidth: 4,
			borderLeftColor: colors.primary,
		},
		infoText: {
			fontSize: 13,
			color: colors.text,
			fontStyle: "italic",
		},
		primaryButton: {
			width: "100%",
			backgroundColor: colors.primary,
			paddingVertical: 14,
			borderRadius: 8,
			alignItems: "center",
			marginBottom: 12,
		},
		primaryButtonText: {
			color: colors.onPrimary,
			fontSize: 16,
			fontWeight: "600",
		},
		secondaryButton: {
			width: "100%",
			backgroundColor: colors.background,
			paddingVertical: 14,
			borderRadius: 8,
			alignItems: "center",
			borderWidth: 1,
			borderColor: colors.border,
		},
		secondaryButtonDisabled: {
			opacity: 0.6,
		},
		secondaryButtonText: {
			color: colors.primary,
			fontSize: 16,
			fontWeight: "600",
		},
	});
