import { makeRedirectUri } from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { signInWithAuthenticationCode } from "../api/services/firebase-service";
import { FirebaseEndpoints } from "../api/types/endpoints";
import { authStorage } from "../api/utils/auth-storage";
import { APP_SCHEME, BACKEND_BASE_URL } from "../config.native";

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

				const response = await signInWithAuthenticationCode({ code });

				const responseData = (response as any)?.data || (response as any);

				if (responseData?.idToken) await authStorage.saveToken(responseData.idToken);
				if (responseData?.refreshToken) await authStorage.saveRefreshToken(responseData.refreshToken);
				if (responseData?.email) await authStorage.saveEmail(responseData.email);
				return response;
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
