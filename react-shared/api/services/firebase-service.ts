import BackendClient from "../clients/backend-client";
import { ApiEndpoints } from "../types/endpoints";
import { AuthResponse, GoogleLoginCallbackRequest, SignInRequest, SignUpRequest } from "../types/firebase";

export async function signIn(data: SignInRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: ApiEndpoints.FirebaseSignIn,
		data,
	});
	return response;
}

export async function signUp(data: SignUpRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: ApiEndpoints.FirebaseSignUp,
		data,
	});

	return response;
}

export async function verifyEmail(oobCode: string) {
	return BackendClient.post<{ message: string }>({
		url: ApiEndpoints.FirebaseVerifyEmail,
		data: { oobCode },
	});
}

export async function googleLoginCallback(data: GoogleLoginCallbackRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: ApiEndpoints.FirebaseGoogleLoginCallback,
		data,
	});

	return response;
}

export async function resendVerificationEmail(email: string) {
	return BackendClient.post<{ message: string }>({
		url: ApiEndpoints.FirebaseResendVerification,
		data: { email },
	});
}

export async function passwordReset(email: string) {
	return BackendClient.post<{ message: string }>({
		url: ApiEndpoints.FirebasePasswordReset,
		data: { email },
	});
}

export async function confirmPasswordReset(oobCode: string, newPassword: string) {
	return BackendClient.post<{ message: string }>({
		url: ApiEndpoints.FirebaseConfirmPasswordReset,
		data: { oobCode, newPassword },
	});
}
