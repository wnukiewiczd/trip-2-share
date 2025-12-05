import BackendClient from "../clients/backend-client";
import { FirebaseEndpoints } from "../types/endpoints";
import { AuthResponse, GoogleLoginCallbackRequest, SignInRequest, SignUpRequest } from "../types/firebase";

export async function signIn(data: SignInRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: FirebaseEndpoints.SignIn,
		data,
	});
	return response;
}

export async function signUp(data: SignUpRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: FirebaseEndpoints.SignUp,
		data,
	});

	return response;
}

export async function verifyEmail(oobCode: string) {
	return BackendClient.post<{ message: string }>({
		url: FirebaseEndpoints.VerifyEmail,
		data: { oobCode },
	});
}

export async function googleLoginCallback(data: GoogleLoginCallbackRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: FirebaseEndpoints.GoogleLoginCallback,
		data,
	});

	return response;
}

export async function resendVerificationEmail(email: string) {
	return BackendClient.post<{ message: string }>({
		url: FirebaseEndpoints.ResendVerification,
		data: { email },
	});
}

export async function passwordReset(email: string) {
	return BackendClient.post<{ message: string }>({
		url: FirebaseEndpoints.PasswordReset,
		data: { email },
	});
}

export async function confirmPasswordReset(oobCode: string, newPassword: string) {
	return BackendClient.post<{ message: string }>({
		url: FirebaseEndpoints.ConfirmPasswordReset,
		data: { oobCode, newPassword },
	});
}
