import { ThemeProvider } from "@/theme/theme-provider";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { Platform } from "react-native";
import Toast from "react-native-toast-message";

export default function RootLayout() {
	const router = useRouter();

	useEffect(() => {
		if (Platform.OS !== "web") return;

		try {
			const channel = new (window as any).BroadcastChannel("oauth_channel");

			const handleMessage = (event: any) => {
				if (event.data?.type === "OAUTH_SUCCESS") {
					setTimeout(() => {
						router.push("/(tabs)");
					}, 500);
				}
			};

			channel.addEventListener("message", handleMessage);

			return () => {
				channel.removeEventListener("message", handleMessage);
				channel.close();
			};
		} catch (e) {
			const handlePostMessage = (event: MessageEvent) => {
				if (event.origin !== "http://localhost:8081") return;

				if (event.data?.type === "OAUTH_SUCCESS") {
					setTimeout(() => {
						router.push("/(tabs)");
					}, 500);
				}
			};

			window.addEventListener("message", handlePostMessage);
			return () => window.removeEventListener("message", handlePostMessage);
		}
	}, [router]);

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
