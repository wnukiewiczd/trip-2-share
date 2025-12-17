import BackendClient from "../clients/backend-client";
import { FirebaseEndpoints } from "../types/endpoints";
import { AuthResponse, AuthenticationCodeSignInRequest, EmailAndPasswordSignInRequest, SignUpRequest } from "../types/firebase";

export async function signInWithEmailAndPassword(data: EmailAndPasswordSignInRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: FirebaseEndpoints.SignIn,
		data,
	});
	return response;
}

export async function signInWithAuthenticationCode(data: AuthenticationCodeSignInRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: FirebaseEndpoints.SignIn,
		data,
	});

	return response;
}

export async function signUpWithEmailAndPassword(data: SignUpRequest) {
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

export async function refreshAuthToken(refreshToken: string) {
	return BackendClient.post<AuthResponse>({
		url: FirebaseEndpoints.Refresh,
		data: { refreshToken },
	});
}

export async function logout(firebaseUid: string) {
    return BackendClient.post<AuthResponse>({
        url: FirebaseEndpoints.Logout,
        data: { firebaseUid },
    });
}