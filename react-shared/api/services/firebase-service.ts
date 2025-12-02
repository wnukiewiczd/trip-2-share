import BackendClient from "../clients/backend-client";
import { ApiEndpoints } from "../types/endpoints";
import { SignInRequest, SignUpRequest, AuthResponse } from "../types/firebase";

export async function signIn(data: SignInRequest) {
	return BackendClient.post<AuthResponse>({
		url: ApiEndpoints.FirebaseSignIn,
		data,
	});
}

export async function signUp(data: SignUpRequest) {
	return BackendClient.post<AuthResponse>({
		url: ApiEndpoints.FirebaseSignUp,
		data,
	});
}

export async function refreshAuthToken(refreshToken: string) {
	return BackendClient.post<AuthResponse>({
		url: ApiEndpoints.FirebaseRefresh,
		data: { refreshToken },
	});
}
