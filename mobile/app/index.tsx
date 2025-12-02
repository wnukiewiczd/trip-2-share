import { useTheme } from "@/theme/theme-provider";
import { verifyEmail } from "@shared/api/services/firebase-service";
import { AxiosError } from "axios";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Check, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

export default function Index() {
	const router = useRouter();
	const { colors } = useTheme();

	const params = useLocalSearchParams<{
		mode?: string;
		oobCode?: string;
		apiKey?: string;
		lang?: string;
	}>();

	const { mode, oobCode } = params;

	const [isVerifying, setIsVerifying] = useState(false);
	const [isVerified, setIsVerified] = useState(false);
	const [error, setError] = useState("");
	const [paramsLoaded, setParamsLoaded] = useState(false);
	const styles = makeStyles(colors);

	useEffect(() => {
		const timer = setTimeout(() => {
			setParamsLoaded(true);

			if (mode === "verifyEmail" && oobCode) {
				verifyEmailHandler();
			} else if (mode === "resetPassword" && oobCode) {
				router.replace({
					pathname: "/reset-password",
					params: { oobCode },
				});
			}
		}, 100);

		return () => clearTimeout(timer);
	}, [oobCode, mode]);

	const verifyEmailHandler = async () => {
		if (!oobCode) {
			setIsVerifying(false);
			setError("Kod weryfikacji jest pusty");
			return;
		}

		setIsVerifying(true);
		try {
			await verifyEmail(oobCode);

			setIsVerified(true);

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Email został zweryfikowany! Możesz się teraz zalogować.",
			});

			setTimeout(() => {
				router.replace("/login");
			}, 2500);
		} catch (error) {
			let errorMessage = "Weryfikacja nie powiodła się";

			if (error instanceof AxiosError) {
				const message = error.response?.data?.message || error.message;

				if (message === "INVALID_OOB_CODE" || message.includes("już został użyty")) {
					errorMessage = "Kod weryfikacyjny już został użyty. Jeśli potrzebujesz nowego kodu, poproś o ponowne wysłanie emaila.";
				} else if (message.includes("Kod weryfikacji")) {
					errorMessage = message;
				} else {
					errorMessage = message;
				}
			} else if (error instanceof Error) {
				errorMessage = error.message;
			}

			setError(errorMessage);
			setIsVerifying(false);

			Toast.show({
				type: "error",
				text1: "Błąd weryfikacji",
				text2: errorMessage,
			});
		}
	};

	if (!paramsLoaded) {
		return (
			<View style={styles.container}>
				<ActivityIndicator size="large" color={colors.primary} />
			</View>
		);
	}

	if (mode === "verifyEmail" && oobCode) {
		return (
			<View style={styles.container}>
				{isVerifying ? (
					<>
						<ActivityIndicator size="large" color={colors.primary} />
						<Text style={styles.text}>Weryfikuję email...</Text>
						<Text style={styles.subtext}>Proszę czekaj</Text>
					</>
				) : isVerified ? (
					<>
						<View style={styles.iconContainer}>
							<Check color={colors.primary} size={80} strokeWidth={1.5} />
						</View>
						<Text style={styles.successText}>Email zweryfikowany!</Text>
						<Text style={styles.text}>Przekierowuję do logowania...</Text>
					</>
				) : (
					<>
						<View style={styles.iconContainer}>
							<X color="#ff4444" size={80} strokeWidth={1.5} />
						</View>
						<Text style={styles.errorText}>Błąd weryfikacji</Text>
						<Text style={styles.errorMessage}>{error}</Text>

						<TouchableOpacity style={styles.button} onPress={() => router.replace("/login")}>
							<Text style={styles.buttonText}>Przejdź do logowania</Text>
						</TouchableOpacity>
					</>
				)}
			</View>
		);
	}

	return <Redirect href="/login" />;
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
			backgroundColor: colors.background,
			padding: 24,
		},
		iconContainer: {
			marginBottom: 24,
		},
		text: {
			fontSize: 16,
			color: colors.text,
			marginTop: 16,
			textAlign: "center",
		},
		subtext: {
			fontSize: 14,
			color: colors.textSecondary,
			marginTop: 8,
		},
		successText: {
			fontSize: 22,
			fontWeight: "bold",
			color: colors.primary,
			marginBottom: 16,
			textAlign: "center",
		},
		errorText: {
			fontSize: 22,
			fontWeight: "bold",
			color: "#ff4444",
			marginBottom: 16,
			textAlign: "center",
		},
		errorMessage: {
			fontSize: 14,
			color: colors.textSecondary,
			textAlign: "center",
			marginBottom: 24,
			paddingHorizontal: 16,
		},
		button: {
			backgroundColor: colors.primary,
			paddingVertical: 12,
			paddingHorizontal: 32,
			borderRadius: 8,
			marginTop: 16,
		},
		buttonText: {
			color: colors.onPrimary,
			fontSize: 16,
			fontWeight: "600",
			textAlign: "center",
		},
	});
