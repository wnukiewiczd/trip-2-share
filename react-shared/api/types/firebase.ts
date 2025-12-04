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

export interface GoogleLoginCallbackRequest {
	code: string;
}
