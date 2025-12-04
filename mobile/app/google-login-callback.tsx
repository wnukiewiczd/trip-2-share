import { googleLoginCallback as googleLoginCallbackService } from "@shared/api/services/firebase-service";
import { authStorage } from "@shared/api/utils/auth-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import Toast from "react-native-toast-message";

export default function GoogleLoginCallback() {
	const router = useRouter();
	const { code } = useLocalSearchParams();

	useEffect(() => {
		if (!code) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Brak kodu autoryzacji",
			});
			setTimeout(() => {
				router.push("/login");
			}, 1500);
			return;
		}

		handleGoogleCallback();
	}, [code, router]);

	const handleGoogleCallback = async () => {
		try {
			const response = await googleLoginCallbackService({ code: code as string });

			if (!response?.idToken) {
				throw new Error("Brak idToken w odpowiedzi");
			}

			await authStorage.saveToken(response.idToken);
			if (response.refreshToken) {
				await authStorage.saveRefreshToken(response.refreshToken);
			}
			if (response.email) {
				await authStorage.saveEmail(response.email);
			}

			Toast.show({
				type: "success",
				text1: "Zalogowano!",
				text2: "Witaj w Trip2Share",
			});

			setTimeout(() => {
				router.push("/(tabs)");
			}, 1500);
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd logowania",
				text2: error instanceof Error ? error.message : "Coś poszło nie tak",
			});

			setTimeout(() => {
				router.push("/login");
			}, 2000);
		}
	};

	return (
		<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
			<ActivityIndicator size="large" color="#0000ff" />
			<Text style={{ marginTop: 16 }}>Logowanie...</Text>
		</View>
	);
}
