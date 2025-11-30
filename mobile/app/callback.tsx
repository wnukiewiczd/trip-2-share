import { googleCallback } from "@shared/api/services/firebase-service";
import { storage } from "@shared/storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Platform, Text, View } from "react-native";
import Toast from "react-native-toast-message";

export default function Callback() {
	const router = useRouter();
	const { code } = useLocalSearchParams();

	useEffect(() => {
		if (!code) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Brak kodu autoryzacji",
			});
			router.push("/login");
			return;
		}

		handleGoogleCallback();
	}, [code, router]);

	const handleGoogleCallback = async () => {
		try {
			const response = await googleCallback({ code: code as string });

			if (!response?.idToken) {
				throw new Error("Brak idToken w odpowiedzi");
			}

			const savedToken = await storage.getItem("idToken");
			Toast.show({
				type: "success",
				text1: "Zalogowano!",
				text2: "Witaj w Trip2Share",
			});

			if (Platform.OS === "web") {
				try {
					const channel = new (window as any).BroadcastChannel("oauth_channel");
					channel.postMessage({ type: "OAUTH_SUCCESS", timestamp: Date.now() });
					channel.close();
				} catch (e) {
					if (window.opener) {
						try {
							window.opener.postMessage({ type: "OAUTH_SUCCESS" }, "*");
						} catch (err) {}
					}
				}

				setTimeout(() => {
					window.close();
				}, 300);
				return;
			}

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
