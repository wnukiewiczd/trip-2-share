import React, { useState } from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Camera, Upload as UploadIcon, Image as ImageIcon } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";

export default function UploadReceipt() {
	const router = useRouter();
	const { id: activityId } = useLocalSearchParams();

	const [selectedImage, setSelectedImage] = useState<string | null>(null);
	const [isProcessing, setIsProcessing] = useState(false);

	const requestCameraPermission = async () => {
		const { status } = await ImagePicker.requestCameraPermissionsAsync();
		if (status !== "granted") {
			Alert.alert("Brak uprawnień", "Potrzebujemy dostępu do aparatu, aby zrobić zdjęcie paragonu");
			return false;
		}
		return true;
	};

	const requestGalleryPermission = async () => {
		const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
		if (status !== "granted") {
			Alert.alert("Brak uprawnień", "Potrzebujemy dostępu do galerii, aby wybrać zdjęcie");
			return false;
		}
		return true;
	};

	const handleCameraClick = async () => {
		const hasPermission = await requestCameraPermission();
		if (!hasPermission) return;

		const result = await ImagePicker.launchCameraAsync({
			mediaTypes: ImagePicker.MediaTypeOptions.Images,
			allowsEditing: true,
			aspect: [4, 3],
			quality: 0.8,
		});

		if (!result.canceled && result.assets[0]) {
			setSelectedImage(result.assets[0].uri);
		}
	};

	const handleGalleryClick = async () => {
		const hasPermission = await requestGalleryPermission();
		if (!hasPermission) return;

		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ImagePicker.MediaTypeOptions.Images,
			allowsEditing: true,
			aspect: [4, 3],
			quality: 0.8,
		});

		if (!result.canceled && result.assets[0]) {
			setSelectedImage(result.assets[0].uri);
		}
	};

	const handleUpload = async () => {
		if (!selectedImage) return;

		setIsProcessing(true);

		// Symulacja OCR / przetwarzania
		setTimeout(() => {
			setIsProcessing(false);

			// Przekieruj do formularza create z danymi
			router.push({
				pathname: `/(tabs)/(activities)/${activityId}/receipts/create`,
				params: {
					imageUri: selectedImage,
					// Tu możesz przekazać dane z OCR
					ocrData: JSON.stringify({
						name: "Biedronka - zakupy",
						date: new Date().toISOString(),
						products: [
							{ name: "Mleko", quantity: 2, price: 3.49 },
							{ name: "Chleb", quantity: 1, price: 4.5 },
						],
					}),
				},
			});
		}, 1500);
	};

	const handleRemoveImage = () => {
		setSelectedImage(null);
	};

	return (
		<View style={styles.container}>
			{/* Header */}
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color="#111827" size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Dodaj paragon</Text>
				<View style={{ width: 24 }} />
			</View>

			<View style={styles.content}>
				{!selectedImage ? (
					<>
						{/* Instructions */}
						<View style={styles.instructionsContainer}>
							<Text style={styles.instructionsTitle}>Zrób zdjęcie paragonu lub wybierz z galerii</Text>
						</View>

						{/* Upload Options */}
						<View style={styles.optionsContainer}>
							{/* Camera Option */}
							<TouchableOpacity style={styles.optionCard} onPress={handleCameraClick} activeOpacity={0.7}>
								<View style={styles.optionIcon}>
									<Camera color="#10B981" size={32} />
								</View>
								<Text style={styles.optionTitle}>Zrób zdjęcie</Text>
								<Text style={styles.optionDescription}>Użyj aparatu telefonu</Text>
							</TouchableOpacity>

							{/* Gallery Option */}
							<TouchableOpacity style={styles.optionCard} onPress={handleGalleryClick} activeOpacity={0.7}>
								<View style={styles.optionIcon}>
									<ImageIcon color="#10B981" size={32} />
								</View>
								<Text style={styles.optionTitle}>Wybierz z galerii</Text>
								<Text style={styles.optionDescription}>Przeglądaj swoje zdjęcia</Text>
							</TouchableOpacity>
						</View>

						{/* Info Card */}
						<View style={styles.infoCard}>
							<Text style={styles.infoText}>Upewnij się, że paragon jest dobrze widoczny i czytelny</Text>
						</View>
					</>
				) : (
					<>
						{/* Image Preview */}
						<View style={styles.previewContainer}>
							<Image source={{ uri: selectedImage }} style={styles.previewImage} />
						</View>

						{/* Action Buttons */}
						<View style={styles.actionsContainer}>
							{isProcessing ? (
								<View style={styles.processingContainer}>
									<ActivityIndicator size="large" color="#10B981" />
									<Text style={styles.processingText}>Przetwarzanie...</Text>
								</View>
							) : (
								<>
									<TouchableOpacity style={styles.primaryButton} onPress={handleUpload} activeOpacity={0.7}>
										<UploadIcon color="#FFFFFF" size={20} />
										<Text style={styles.primaryButtonText}>Przetwórz paragon</Text>
									</TouchableOpacity>

									<TouchableOpacity style={styles.secondaryButton} onPress={handleRemoveImage} activeOpacity={0.7}>
										<Text style={styles.secondaryButtonText}>Wybierz inne zdjęcie</Text>
									</TouchableOpacity>
								</>
							)}
						</View>

						{/* Info */}
						<View style={styles.infoCard}>
							<Text style={styles.infoText}>Automatycznie odczytamy produkty i ceny z paragonu</Text>
						</View>
					</>
				)}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#F9FAFB",
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingTop: 60,
		paddingBottom: 16,
		backgroundColor: "#FFFFFF",
		borderBottomWidth: 1,
		borderBottomColor: "#E5E7EB",
	},
	backButton: {
		padding: 4,
	},
	headerTitle: {
		fontSize: 18,
		fontWeight: "600",
		color: "#111827",
	},
	content: {
		flex: 1,
		padding: 24,
	},
	instructionsContainer: {
		marginBottom: 32,
	},
	instructionsTitle: {
		fontSize: 20,
		fontWeight: "600",
		color: "#111827",
		textAlign: "center",
	},
	optionsContainer: {
		gap: 16,
		marginBottom: 24,
	},
	optionCard: {
		backgroundColor: "#FFFFFF",
		borderRadius: 16,
		padding: 24,
		alignItems: "center",
		borderWidth: 2,
		borderColor: "#E5E7EB",
	},
	optionIcon: {
		width: 64,
		height: 64,
		borderRadius: 32,
		backgroundColor: "#D1FAE5",
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 16,
	},
	optionTitle: {
		fontSize: 18,
		fontWeight: "600",
		color: "#111827",
		marginBottom: 8,
	},
	optionDescription: {
		fontSize: 14,
		color: "#6B7280",
		textAlign: "center",
	},
	infoCard: {
		backgroundColor: "#EFF6FF",
		borderRadius: 12,
		padding: 16,
		borderWidth: 1,
		borderColor: "#DBEAFE",
	},
	infoText: {
		fontSize: 14,
		color: "#1E40AF",
		textAlign: "center",
	},
	previewContainer: {
		marginBottom: 24,
		borderRadius: 16,
		overflow: "hidden",
		borderWidth: 2,
		borderColor: "#E5E7EB",
	},
	previewImage: {
		width: "100%",
		height: 400,
		resizeMode: "contain",
		backgroundColor: "#F3F4F6",
	},
	actionsContainer: {
		gap: 12,
		marginBottom: 24,
	},
	processingContainer: {
		alignItems: "center",
		paddingVertical: 24,
	},
	processingText: {
		fontSize: 16,
		color: "#6B7280",
		marginTop: 12,
	},
	primaryButton: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		height: 56,
		backgroundColor: "#10B981",
		borderRadius: 12,
	},
	primaryButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
	secondaryButton: {
		height: 56,
		backgroundColor: "#F3F4F6",
		borderRadius: 12,
		justifyContent: "center",
		alignItems: "center",
	},
	secondaryButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#374151",
	},
});
