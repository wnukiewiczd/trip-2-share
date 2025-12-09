import { Stack, useSegments } from "expo-router";
import { ThemeProvider } from "@/theme/theme-provider";
import Toast from "react-native-toast-message";
import { AuthProvider, useAuth } from "@/auth/auth-provider";
import { View, ActivityIndicator } from "react-native";
import { useEffect } from "react";

function RootLayoutNav() {
	const { checkAuth, isLoggedIn, isLoading } = useAuth();
	const segments = useSegments();

	useEffect(() => {
		checkAuth();
	}, [segments, checkAuth]);

	if (isLoading) {
		return (
			<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
				<ActivityIndicator size="large" />
			</View>
		);
	}

	return (
		<ThemeProvider>
			<Stack screenOptions={{ headerShown: false }}>
				<Stack.Protected guard={isLoggedIn}>
					<Stack.Screen name="(tabs)" />
				</Stack.Protected>

				<Stack.Protected guard={!isLoggedIn}>
					<Stack.Screen name="index" />
					<Stack.Screen name="login" />
					<Stack.Screen name="register" />
					<Stack.Screen name="forgot-password" />
					<Stack.Screen name="reset-password" />
					<Stack.Screen name="email-sent" />
				</Stack.Protected>
			</Stack>
			<Toast />
		</ThemeProvider>
	);
}

export default function RootLayout() {
	return (
		<AuthProvider>
			<RootLayoutNav />
		</AuthProvider>
	);
}
