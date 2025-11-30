import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Platform } from "react-native";

WebBrowser.maybeCompleteAuthSession();

export const useGoogleAuth = () => {
	const [user] = useState(null);
	const [loading, setLoading] = useState(false);

	const handleGoogleSignIn = async () => {
		setLoading(true);
		try {
			if (Platform.OS === "web") {
				await handleWebGoogleSignIn();
			} else {
				await handleNativeGoogleSignIn();
			}
		} catch (error) {
			throw error;
		} finally {
			setLoading(false);
		}
	};

	const handleWebGoogleSignIn = async () => {
		const authUrl = "http://localhost:8000/api/firebase/google-oauth-start/";
		const width = 500;
		const height = 600;
		const left = (window.innerWidth - width) / 2;
		const top = (window.innerHeight - height) / 2;

		const popupWindow = window.open(authUrl, "GoogleAuth", `width=${width},height=${height},left=${left},top=${top}`);

		if (!popupWindow) {
			throw new Error("Nie udało się otworzyć okna przeglądarki");
		}
	};

	const handleNativeGoogleSignIn = async () => {
		const authUrl = "http://localhost:8000/api/firebase/google-oauth-start/";

		const result = await WebBrowser.openAuthSessionAsync(authUrl, "http://localhost:8081/callback");

		if (result.type === "success" && result.url) {
			const url = new URL(result.url);
			const code = url.searchParams.get("code");

			if (!code) {
				throw new Error("Brak kodu autoryzacji");
			}

			return { success: true };
		} else {
			throw new Error("Logowanie anulowane");
		}
	};

	return {
		handleGoogleSignIn,
		user,
		loading,
	};
};
