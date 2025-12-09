import { googleLoginCallback as googleLoginCallbackService } from "../api/services/firebase-service";
import { authStorage } from "../api/utils/auth-storage";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { makeRedirectUri } from "expo-auth-session";
import { FirebaseEndpoints } from "../api/types/endpoints";
import { BACKEND_BASE_URL } from "../config.native";

export const useGoogleAuth = () => {
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		WebBrowser.maybeCompleteAuthSession();
	}, []);

	const googleSignIn = async () => {
		setLoading(true);
		try {
			const redirectUri = makeRedirectUri({
				scheme: "exp", // Pozniej zmienic na to z configu APP_SCHEME
				path: "google-oauth-callback",
			});
			const authUrl =
				BACKEND_BASE_URL +
				FirebaseEndpoints.GoogleOauthStart +
				`?redirect_uri=${encodeURIComponent(redirectUri)}&ngrok-skip-browser-warning=1`;

			const result = await WebBrowser.openAuthSessionAsync(authUrl);

			if (result.type === "success" && result.url) {
				const url = new URL(result.url);
				const code = url.searchParams.get("code");

				if (!code) {
					throw new Error("Brak kodu autoryzacji");
				}

				const response = await googleLoginCallbackService({ code });

				if (response?.idToken) {
					await authStorage.saveToken(response.idToken);
				}
				if (response?.refreshToken) {
					await authStorage.saveRefreshToken(response.refreshToken);
				}
				if (response?.email) {
					await authStorage.saveEmail(response.email);
				}

				return { success: true };
			} else {
				throw new Error("Logowanie anulowane");
			}
		} catch (error) {
			throw error;
		} finally {
			setLoading(false);
		}
	};

	return {
		googleSignIn,
		loading,
	};
};
