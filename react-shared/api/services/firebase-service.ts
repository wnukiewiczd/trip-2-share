import BackendClient from "../clients/backend-client";

export enum FirebaseApiEndpoints {
  SignIn = "/firebase/signin/",
  SignUp = "/firebase/signup/",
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

export async function signIn(data: SignInRequest) {
  return BackendClient.post<AuthResponse>({
    url: FirebaseApiEndpoints.SignIn,
    data,
  });
}

export async function signUp(data: SignUpRequest) {
  return BackendClient.post<AuthResponse>({
    url: FirebaseApiEndpoints.SignUp,
    data,
  });
}
