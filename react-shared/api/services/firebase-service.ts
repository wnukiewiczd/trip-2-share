import { storage } from "../../storage";
import BackendClient from "../clients/backend-client";

export enum FirebaseApiEndpoints {
	SignIn = "/firebase/signin/",
	SignUp = "/firebase/signup/",
	VerifyEmail = "/firebase/verify-email/",
	GoogleCallback = "/firebase/google-callback/",
}

export interface SignInRequest {
	email: string;
	password: string;
}

export interface SignUpRequest {
	email: string;
	password: string;
}

export interface AuthResponse {
	localId: string;
	email: string;
	idToken?: string;
	refreshToken?: string;
}

export interface GoogleCallbackRequest {
	code: string;
}

export async function signIn(data: SignInRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: FirebaseApiEndpoints.SignIn,
		data,
	});
	return response;
}

export async function signUp(data: SignUpRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: FirebaseApiEndpoints.SignUp,
		data,
	});

	return response;
}

export async function verifyEmail(oobCode: string) {
	return BackendClient.post<{ message: string }>({
		url: FirebaseApiEndpoints.VerifyEmail,
		data: { oobCode },
	});
}

export async function googleCallback(data: GoogleCallbackRequest) {
	const response = await BackendClient.post<AuthResponse>({
		url: FirebaseApiEndpoints.GoogleCallback,
		data,
	});

	return response;
}

export async function logout() {
	await storage.removeItem("idToken");
	await storage.removeItem("refreshToken");
}
