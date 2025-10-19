import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Modal } from "react-native";
import { Eye, EyeOff, Receipt } from "lucide-react-native";
import { useRouter } from "expo-router";

export default function Login() {
	const router = useRouter();

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);

	// Register form state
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
				{/* Logo Section */}
				<View style={styles.logoContainer}>
					<View style={styles.logoCircle}>
						<Receipt color="#fff" size={48} />
					</View>
					<Text style={styles.appTitle}>Split Receipt</Text>
					<Text style={styles.appSubtitle}>Zarządzaj kosztami z łatwością</Text>
				</View>

				{/* Login Form */}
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

			{/* Register Modal */}
			<Modal visible={isRegisterDialogOpen} animationType="slide" transparent={true} onRequestClose={handleCloseRegisterDialog}>
				<View style={styles.modalOverlay}>
					<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalContainer}>
						<ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
							{/* Modal Header */}
							<View style={styles.modalHeader}>
								<Text style={styles.modalTitle}>Rejestracja</Text>
								<TouchableOpacity onPress={handleCloseRegisterDialog} style={styles.closeButton}>
									<Text style={styles.closeButtonText}>✕</Text>
								</TouchableOpacity>
							</View>

							{/* Register Form */}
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

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#FFFFFF",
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
		backgroundColor: "#10B981",
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 16,
	},
	appTitle: {
		fontSize: 32,
		fontWeight: "bold",
		color: "#111827",
		marginBottom: 8,
	},
	appSubtitle: {
		fontSize: 16,
		color: "#6B7280",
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
		color: "#374151",
		marginBottom: 8,
	},
	input: {
		height: 48,
		borderWidth: 1,
		borderColor: "#D1D5DB",
		borderRadius: 8,
		paddingHorizontal: 16,
		fontSize: 16,
		color: "#111827",
		backgroundColor: "#FFFFFF",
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
		borderColor: "#D1D5DB",
		borderRadius: 8,
		paddingHorizontal: 16,
		paddingRight: 48,
		fontSize: 16,
		color: "#111827",
		backgroundColor: "#FFFFFF",
	},
	eyeIcon: {
		position: "absolute",
		right: 16,
		padding: 4,
	},
	primaryButton: {
		height: 48,
		backgroundColor: "#10B981",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		marginTop: 8,
	},
	primaryButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
	secondaryButton: {
		height: 48,
		backgroundColor: "#F3F4F6",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		marginTop: 12,
	},
	secondaryButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#374151",
	},
	registerContainer: {
		flexDirection: "row",
		justifyContent: "center",
		marginTop: 24,
	},
	registerText: {
		fontSize: 14,
		color: "#6B7280",
	},
	registerLink: {
		fontSize: 14,
		color: "#10B981",
		fontWeight: "600",
	},
	modalOverlay: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.5)",
		justifyContent: "flex-end",
	},
	modalContainer: {
		backgroundColor: "#FFFFFF",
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
		color: "#111827",
	},
	closeButton: {
		padding: 4,
	},
	closeButtonText: {
		fontSize: 24,
		color: "#6B7280",
	},
});
