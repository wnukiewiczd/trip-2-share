import { useAuth } from "@/auth/auth-provider";
import { useTheme } from "@/theme/theme-provider";
import { updateCurrentUserProfile } from "@shared/api/services/user-service";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
	ActivityIndicator,
	Image,
	KeyboardAvoidingView,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export default function SetDisplayName() {
	const router = useRouter();
	const { colors } = useTheme();
	const styles = makeStyles(colors);
	const { currentUser, updateUser } = useAuth();

	const [name, setName] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	const handleSave = async () => {
		if (!name.trim()) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Wpisz swoją nazwę",
			});
			return;
		}

		setIsLoading(true);
		try {
			const updatedUserData = await updateCurrentUserProfile({ name: name.trim() });

			if (currentUser) {
				const userToSave = {
					...currentUser,
					...updatedUserData,
					name: name.trim(),
				};

				await updateUser(userToSave);
			}

			Toast.show({
				type: "success",
				text1: "Gotowe!",
				text2: "Nazwa została ustawiona.",
			});

			router.replace("/(tabs)");
		} catch (error) {
			console.error(error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się zapisać nazwy.",
			});
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<SafeAreaView style={styles.container}>
			<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
				<ScrollView contentContainerStyle={styles.scrollContent}>
					<View style={styles.logoContainer}>
						<Image source={require("@/assets/images/playstore_notext.png")} style={styles.logoImage} resizeMode="contain" />
						<Text style={styles.title}>Witaj w Trip2Share!</Text>
						<Text style={styles.subtitle}>Jak mają Cię widzieć inni?</Text>
					</View>

					<View style={styles.formContainer}>
						<View style={styles.inputGroup}>
							<Text style={styles.label}>Twoja nazwa wyświetlana</Text>
							<TextInput
								style={styles.input}
								value={name}
								onChangeText={setName}
								placeholder="Wpisz nazwę (np. Twoje imię)"
								placeholderTextColor={colors.placeholder}
								autoCorrect={false}
								editable={!isLoading}
							/>
						</View>

						<TouchableOpacity style={[styles.primaryButton, isLoading && styles.buttonDisabled]} onPress={handleSave} disabled={isLoading}>
							{isLoading ? (
								<ActivityIndicator color={colors.onPrimary} />
							) : (
								<Text style={styles.primaryButtonText}>Przejdź do aplikacji</Text>
							)}
						</TouchableOpacity>
					</View>
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
		scrollContent: {
			flexGrow: 1,
			justifyContent: "center",
			padding: 24,
		},
		logoContainer: {
			alignItems: "center",
			marginBottom: 48,
		},
		logoImage: {
			width: 80,
			height: 80,
			marginBottom: 16,
		},
		title: {
			fontSize: 24,
			fontWeight: "bold",
			color: colors.text,
			marginBottom: 8,
		},
		subtitle: {
			fontSize: 16,
			color: colors.secondary,
		},
		formContainer: {
			width: "100%",
			maxWidth: 400,
			alignSelf: "center",
		},
		inputGroup: {
			marginBottom: 24,
		},
		label: {
			fontSize: 14,
			fontWeight: "500",
			color: colors.text,
			marginBottom: 8,
		},
		input: {
			height: 48,
			borderWidth: 1,
			borderColor: colors.border,
			borderRadius: 8,
			paddingHorizontal: 16,
			fontSize: 16,
			color: colors.text,
			backgroundColor: colors.background,
		},
		primaryButton: {
			height: 48,
			backgroundColor: colors.primary,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
		},
		primaryButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		buttonDisabled: {
			opacity: 0.6,
		},
	});
