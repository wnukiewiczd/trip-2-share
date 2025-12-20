import { User } from "./users";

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

export interface AuthResponse {
	localId: string;
	email: string;
	idToken: string;
	refreshToken: string;
	currentUser?: User;
}
