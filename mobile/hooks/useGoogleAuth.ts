import { googleLoginCallback as googleLoginCallbackService } from "@shared/api/services/firebase-service";
import { authStorage } from "@shared/api/utils/auth-storage";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";

const BASE_URL = "http://localhost:8000/api";

WebBrowser.maybeCompleteAuthSession();

export const useGoogleAuth = () => {
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		WebBrowser.maybeCompleteAuthSession();
	}, []);

	const handleGoogleSignIn = async () => {
		setLoading(true);
		try {
			const authUrl = `${BASE_URL}/firebase/google-oauth-start/`;
			const redirectUrl = "http://localhost:8081/google-login-callback";

			const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);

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
		handleGoogleSignIn,
		loading,
	};
};
