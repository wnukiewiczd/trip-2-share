import { ThemeProvider } from "@/theme/theme-provider";
import { Stack } from "expo-router";
import Toast from "react-native-toast-message";

export default function RootLayout() {
	return (
		<ThemeProvider>
			<Stack
				screenOptions={{
					headerShown: false,
				}}
			>
				<Stack.Screen name="index" />
				<Stack.Screen name="(tabs)" />
				<Stack.Screen name="login" />
				<Stack.Screen name="register" />
				<Stack.Screen name="forgot-password" />
				<Stack.Screen name="reset-password" />
				<Stack.Screen name="verify-email-prompt" />
				<Stack.Screen name="callback" />
			</Stack>
			<Toast />
		</ThemeProvider>
	);
}
