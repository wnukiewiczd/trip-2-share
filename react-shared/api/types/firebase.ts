export interface EmailAndPasswordSignInRequest {
	email: string;
	password: string;
}

export interface AuthenticationCodeSignInRequest {
	code: string;
}

export interface SignUpRequest {
	email: string;
	password: string;
	name: string;
}

export interface CurrentUser {
	id: string;
	email: string;
	name: string;
	firebase_uid: string;
}

export interface AuthResponse {
	localId: string;
	email: string;
	idToken: string;
	refreshToken: string;
	currentUser?: CurrentUser;
}
