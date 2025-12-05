export enum ApiEndpoints {
	Activities = "/api/activities/",
	Members = "/api/members/",
	Receipts = "/api/receipts/",
	Splits = "/api/splits/",
	OcrExtractReceipt = "/api/ocrReader/extractReceiptData",
}

export enum FirebaseEndpoints {
	SignIn = "/firebase/signin/",
	SignUp = "/firebase/signup/",
	VerifyEmail = "/firebase/verify-email/",
	GoogleOauthStart = "/firebase/google-oauth-start/",
	GoogleLoginCallback = "/firebase/google-login-callback/",
	ResendVerification = "/firebase/resend-verification/",
	PasswordReset = "/firebase/password-reset/",
	ConfirmPasswordReset = "/firebase/confirm-password-reset/",
	Refresh = "/firebase/refresh/",
	Logout = "/firebase/logout/",
}
