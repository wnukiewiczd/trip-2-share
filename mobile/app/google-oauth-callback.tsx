import { googleLoginCallback as googleLoginCallbackService } from "@shared/api/services/firebase-service";
import { authStorage } from "@shared/api/utils/auth-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import Toast from "react-native-toast-message";

export default function GoogleOauthCallback() {
	const router = useRouter();
	const { code } = useLocalSearchParams();

	useEffect(() => {
		if (!code) {
			router.push("/login");
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Logowanie nie powiodło się",
			});
		}

		handleGoogleCallback();
	}, [code, router]);

	const handleGoogleCallback = async () => {
		try {
			// const {idToken, refreshToken, email} = await googleLoginCallbackService({ code: code as string });
			// if (!(idToken && refreshToken && email)) {
			// 	throw new Error("Błąd podczas logowania");
			// }
			// await authStorage.saveToken(idToken);
			// await authStorage.saveRefreshToken(refreshToken);
			// await authStorage.saveEmail(email);
			// Toast.show({
			// 	type: "success",
			// 	text1: "Zalogowano!",
			// 	text2: "Witaj w Trip2Share",
			// });
			// setTimeout(() => {
			// 	router.push("/(tabs)");
			// }, 1500);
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
