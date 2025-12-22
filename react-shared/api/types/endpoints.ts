export enum ApiEndpoints {
	Activities = "/api/activities/",
	Members = "/api/members/",
	Receipts = "/api/receipts/",
	Splits = "/api/splits/",
	Payments = "/api/payments/",
	OcrExtractReceipt = "/api/ocrReader/extractReceiptData",
}

export enum FirebaseEndpoints {
	SignIn = "/firebase/signin/",
	SignInWithCode = "/firebase/signin-with-code/",
	SignUp = "/firebase/signup/",
	VerifyEmail = "/firebase/verify-email/",
	GoogleOauthStart = "/firebase/google-oauth-start/",
	ResendVerification = "/firebase/resend-verification/",
	PasswordReset = "/firebase/password-reset/",
	ConfirmPasswordReset = "/firebase/confirm-password-reset/",
	Refresh = "/firebase/refresh/",
	Logout = "/firebase/logout/",
	UpdateProfile = "/firebase/users/me/",
}
