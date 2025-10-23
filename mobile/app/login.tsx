import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Modal } from "react-native";
import { Eye, EyeOff, Receipt } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/theme/theme-provider";

export default function Login() {
	const router = useRouter();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);

	const [registerName, setRegisterName] = useState("");
	const [registerEmail, setRegisterEmail] = useState("");
	const [registerPassword, setRegisterPassword] = useState("");
	const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");
	const [showRegisterPassword, setShowRegisterPassword] = useState(false);
	const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false);

	const handleDemoLogin = () => {
		setEmail("demo@splitreceipt.pl");
		setPassword("demo1234");
		setTimeout(() => {
			router.push("/(tabs)");
		}, 500);
	};

	const handleRegisterSubmit = () => {
		if (registerPassword !== registerConfirmPassword) {
			alert("Hasła nie są identyczne!");
			return;
		}

		console.log("Registering user:", {
			name: registerName,
			email: registerEmail,
			password: registerPassword,
		});

		handleCloseRegisterDialog();
	};

	const handleCloseRegisterDialog = () => {
		setIsRegisterDialogOpen(false);
		setRegisterName("");
		setRegisterEmail("");
		setRegisterPassword("");
		setRegisterConfirmPassword("");
		setShowRegisterPassword(false);
		setShowRegisterConfirmPassword(false);
	};

	return (
		<KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
			<ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
				<View style={styles.logoContainer}>
					<View style={styles.logoCircle}>
						<Receipt color="#fff" size={48} />
					</View>
					<Text style={styles.appTitle}>Split Receipt</Text>
					<Text style={styles.appSubtitle}>Zarządzaj kosztami z łatwością</Text>
				</View>

				<View style={styles.formContainer}>
					<View style={styles.inputGroup}>
						<Text style={styles.label}>Email</Text>
						<TextInput
							style={styles.input}
							value={email}
							onChangeText={setEmail}
							placeholder="jan@example.com"
							placeholderTextColor="#9CA3AF"
							keyboardType="email-address"
							autoCapitalize="none"
							autoCorrect={false}
						/>
					</View>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Hasło</Text>
						<View style={styles.passwordContainer}>
							<TextInput
								style={styles.passwordInput}
								value={password}
								onChangeText={setPassword}
								placeholder="••••••••"
								placeholderTextColor="#9CA3AF"
								secureTextEntry={!showPassword}
								autoCapitalize="none"
								autoCorrect={false}
							/>
							<TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}>
								{showPassword ? <EyeOff color="#6B7280" size={20} /> : <Eye color="#6B7280" size={20} />}
							</TouchableOpacity>
						</View>
					</View>

					<TouchableOpacity style={styles.primaryButton}>
						<Text style={styles.primaryButtonText}>Zaloguj się</Text>
					</TouchableOpacity>

					<TouchableOpacity style={styles.secondaryButton} onPress={handleDemoLogin}>
						<Text style={styles.secondaryButtonText}>Demo</Text>
					</TouchableOpacity>

					<View style={styles.registerContainer}>
						<Text style={styles.registerText}>Nie masz konta? </Text>
						<TouchableOpacity onPress={() => setIsRegisterDialogOpen(true)}>
							<Text style={styles.registerLink}>Zarejestruj się</Text>
						</TouchableOpacity>
					</View>
				</View>
			</ScrollView>

			<Modal visible={isRegisterDialogOpen} animationType="slide" transparent={true} onRequestClose={handleCloseRegisterDialog}>
				<View style={styles.modalOverlay}>
					<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalContainer}>
						<ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
							<View style={styles.modalHeader}>
								<Text style={styles.modalTitle}>Rejestracja</Text>
								<TouchableOpacity onPress={handleCloseRegisterDialog} style={styles.closeButton}>
									<Text style={styles.closeButtonText}>✕</Text>
								</TouchableOpacity>
							</View>

							<View style={styles.inputGroup}>
								<Text style={styles.label}>Imię</Text>
								<TextInput
									style={styles.input}
									value={registerName}
									onChangeText={setRegisterName}
									placeholder="Jan Kowalski"
									placeholderTextColor="#9CA3AF"
									autoCapitalize="words"
								/>
							</View>

							<View style={styles.inputGroup}>
								<Text style={styles.label}>Email</Text>
								<TextInput
									style={styles.input}
									value={registerEmail}
									onChangeText={setRegisterEmail}
									placeholder="jan@example.com"
									placeholderTextColor="#9CA3AF"
									keyboardType="email-address"
									autoCapitalize="none"
									autoCorrect={false}
								/>
							</View>

							<View style={styles.inputGroup}>
								<Text style={styles.label}>Hasło</Text>
								<View style={styles.passwordContainer}>
									<TextInput
										style={styles.passwordInput}
										value={registerPassword}
										onChangeText={setRegisterPassword}
										placeholder="••••••••"
										placeholderTextColor="#9CA3AF"
										secureTextEntry={!showRegisterPassword}
										autoCapitalize="none"
										autoCorrect={false}
									/>
									<TouchableOpacity style={styles.eyeIcon} onPress={() => setShowRegisterPassword(!showRegisterPassword)}>
										{showRegisterPassword ? <EyeOff color="#6B7280" size={20} /> : <Eye color="#6B7280" size={20} />}
									</TouchableOpacity>
								</View>
							</View>

							<View style={styles.inputGroup}>
								<Text style={styles.label}>Potwierdź hasło</Text>
								<View style={styles.passwordContainer}>
									<TextInput
										style={styles.passwordInput}
										value={registerConfirmPassword}
										onChangeText={setRegisterConfirmPassword}
										placeholder="••••••••"
										placeholderTextColor="#9CA3AF"
										secureTextEntry={!showRegisterConfirmPassword}
										autoCapitalize="none"
										autoCorrect={false}
									/>
									<TouchableOpacity style={styles.eyeIcon} onPress={() => setShowRegisterConfirmPassword(!showRegisterConfirmPassword)}>
										{showRegisterConfirmPassword ? <EyeOff color="#6B7280" size={20} /> : <Eye color="#6B7280" size={20} />}
									</TouchableOpacity>
								</View>
							</View>

							<TouchableOpacity style={styles.primaryButton} onPress={handleRegisterSubmit}>
								<Text style={styles.primaryButtonText}>Zarejestruj się</Text>
							</TouchableOpacity>
						</ScrollView>
					</KeyboardAvoidingView>
				</View>
			</Modal>
		</KeyboardAvoidingView>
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
		logoCircle: {
			width: 96,
			height: 96,
			borderRadius: 48,
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
			marginBottom: 16,
		},
		appTitle: {
			fontSize: 32,
			fontWeight: "bold",
			color: colors.text,
			marginBottom: 8,
		},
		appSubtitle: {
			fontSize: 16,
			color: colors.primary,
		},
		formContainer: {
			width: "100%",
			maxWidth: 400,
			alignSelf: "center",
		},
		inputGroup: {
			marginBottom: 16,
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
		passwordContainer: {
			position: "relative",
			flexDirection: "row",
			alignItems: "center",
		},
		passwordInput: {
			flex: 1,
			height: 48,
			borderWidth: 1,
			borderColor: colors.border,
			borderRadius: 8,
			paddingHorizontal: 16,
			paddingRight: 48,
			fontSize: 16,
			color: colors.text,
			backgroundColor: colors.background,
		},
		eyeIcon: {
			position: "absolute",
			right: 16,
			padding: 4,
		},
		primaryButton: {
			height: 48,
			backgroundColor: colors.primary,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
			marginTop: 8,
		},
		primaryButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		secondaryButton: {
			height: 48,
			backgroundColor: colors.secondary,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
			marginTop: 12,
		},
		secondaryButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.primary,
		},
		registerContainer: {
			flexDirection: "row",
			justifyContent: "center",
			marginTop: 24,
		},
		registerText: {
			fontSize: 14,
			color: colors.text,
		},
		registerLink: {
			fontSize: 14,
			color: colors.primary,
			fontWeight: "600",
		},
		modalOverlay: {
			flex: 1,
			backgroundColor: "rgba(0, 0, 0, 0.5)",
			justifyContent: "flex-end",
		},
		modalContainer: {
			backgroundColor: colors.background,
			borderTopLeftRadius: 20,
			borderTopRightRadius: 20,
			maxHeight: "90%",
		},
		modalContent: {
			padding: 24,
		},
		modalHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 24,
		},
		modalTitle: {
			fontSize: 24,
			fontWeight: "bold",
			color: colors.text,
		},
		closeButton: {
			padding: 4,
		},
		closeButtonText: {
			fontSize: 24,
			color: colors.secondary,
		},
	});
