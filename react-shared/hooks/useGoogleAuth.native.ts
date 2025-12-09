import { signInWithAuthenticationCode } from "../api/services/firebase-service";
import { authStorage } from "../api/utils/auth-storage";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { makeRedirectUri } from "expo-auth-session";
import { FirebaseEndpoints } from "../api/types/endpoints";
import { BACKEND_BASE_URL, APP_SCHEME } from "../config.native";

export const useGoogleAuth = () => {
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		WebBrowser.maybeCompleteAuthSession();
	}, []);

	const googleSignIn = async () => {
		setLoading(true);
		try {
			const redirectUri = makeRedirectUri({
				scheme: APP_SCHEME,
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

				const { idToken, refreshToken, email } = await signInWithAuthenticationCode({ code });

				await authStorage.saveToken(idToken);
				await authStorage.saveRefreshToken(refreshToken);
				await authStorage.saveEmail(email);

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
