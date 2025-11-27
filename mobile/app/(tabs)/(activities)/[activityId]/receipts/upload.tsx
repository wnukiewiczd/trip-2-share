import React, { useState } from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Camera, Upload as UploadIcon, Image as ImageIcon, Pencil as PencilIcon } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "@/theme/theme-provider";
import { extractReceiptData } from "@shared/api/services/receipt-service";
import { Toast } from "react-native-toast-message/lib/src/Toast";

export default function UploadReceipt() {
	const router = useRouter();
	const { activityId, logged_as_member } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [selectedImage, setSelectedImage] = useState<any | null>(null);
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
			mediaTypes: ["images"],
			allowsEditing: true,
			quality: 1,
		});

		if (!result.canceled && result.assets[0]) {
			setSelectedImage(result.assets[0].uri);
		}
	};

	const handleGalleryClick = async () => {
		const hasPermission = await requestGalleryPermission();
		if (!hasPermission) return;

		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ["images"],
			allowsEditing: true,
			quality: 1,
		});

		if (!result.canceled && result.assets[0]) {
			setSelectedImage(result.assets[0].uri);
		}
	};

	const handleManualInsertClick = async () => {
		router.push({
			pathname: "/(tabs)/(activities)/[activityId]/receipts/create",
			params: {
				activityId: String(activityId),
				logged_as_member,
			},
		});
	};

	const handleUpload = async () => {
		if (!selectedImage) return;

		setIsProcessing(true);

		try {
			const receiptData = await extractReceiptData(selectedImage);

			router.push({
				pathname: "/(tabs)/(activities)/[activityId]/receipts/create",
				params: {
					activityId: String(activityId),
					ocrData: JSON.stringify(receiptData),
					logged_as_member,
				},
			});

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Paragon został odczytany!",
			});
		} catch (error: any) {
			console.error("Błąd podczas przetwarzania obrazu:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: error?.response?.data?.message,
			});
		} finally {
			setIsProcessing(false);
		}
	};

	const handleRemoveImage = () => {
		setSelectedImage(null);
	};

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Dodawanie paragonu</Text>
				<View style={{ width: 24 }} />
			</View>

			<View style={styles.content}>
				{!selectedImage ? (
					<>
						<View style={styles.instructionsContainer}>
							<Text style={styles.instructionsTitle}>Wybierz sposób wprowadzenia nowego paragonu</Text>
						</View>

						<View style={styles.optionsContainer}>
							<TouchableOpacity style={styles.optionCard} onPress={handleCameraClick} activeOpacity={0.7}>
								<View style={styles.optionIcon}>
									<Camera color={colors.primary} size={32} />
								</View>
								<Text style={styles.optionTitle}>Nowe zdjęcie</Text>
								<Text style={styles.optionDescription}>Zrób zdjęcie aparatem telefonu</Text>
							</TouchableOpacity>

							<TouchableOpacity style={styles.optionCard} onPress={handleGalleryClick} activeOpacity={0.7}>
								<View style={styles.optionIcon}>
									<ImageIcon color={colors.primary} size={32} />
								</View>
								<Text style={styles.optionTitle}>Istniejące zdjęcie</Text>
								<Text style={styles.optionDescription}>Wybierz paragon z galerii zdjęć</Text>
							</TouchableOpacity>

							<TouchableOpacity style={styles.optionCard} onPress={handleManualInsertClick} activeOpacity={0.7}>
								<View style={styles.optionIcon}>
									<PencilIcon color={colors.primary} size={32} />
								</View>
								<Text style={styles.optionTitle}>Ręczne dodawanie</Text>
								<Text style={styles.optionDescription}>Wprowadź paragon bez zdjęcia</Text>
							</TouchableOpacity>
						</View>
					</>
				) : (
					<>
						<View style={styles.previewContainer}>
							<Image source={{ uri: selectedImage }} style={styles.previewImage} />
						</View>

						<View style={styles.actionsContainer}>
							{isProcessing ? (
								<View style={styles.processingContainer}>
									<ActivityIndicator size="large" color={colors.primary} />
									<Text style={styles.processingText}>Przetwarzanie...</Text>
								</View>
							) : (
								<>
									<TouchableOpacity style={styles.primaryButton} onPress={handleUpload} activeOpacity={0.7}>
										<UploadIcon color="#FFFFFF" size={20} />
										<Text style={styles.primaryButtonText}>Przetwórz paragon</Text>
									</TouchableOpacity>

									<TouchableOpacity style={styles.secondaryButton} onPress={handleRemoveImage} activeOpacity={0.7}>
										<Text style={styles.secondaryButtonText}>Wycofaj paragon</Text>
									</TouchableOpacity>
								</>
							)}
						</View>
					</>
				)}
			</View>
		</View>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
		header: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			paddingHorizontal: 16,
			paddingTop: 60,
			paddingBottom: 16,
			backgroundColor: colors.background,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		backButton: {
			padding: 4,
		},
		headerTitle: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.primary,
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
			color: colors.text,
			textAlign: "center",
		},
		optionsContainer: {
			gap: 16,
			marginBottom: 24,
		},
		optionCard: {
			backgroundColor: colors.background,
			borderRadius: 16,
			padding: 24,
			alignItems: "center",
			borderWidth: 2,
			borderColor: colors.border,
		},
		optionIcon: {
			width: 64,
			height: 64,
			borderRadius: 32,
			backgroundColor: colors.primaryLight,
			justifyContent: "center",
			alignItems: "center",
		},
		optionTitle: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 8,
		},
		optionDescription: {
			fontSize: 13,
			color: colors.secondary,
			textAlign: "center",
		},
		infoCard: {
			backgroundColor: colors.infoBackground,
			borderRadius: 12,
			padding: 16,
			borderWidth: 1,
			borderColor: colors.infoBorder,
		},
		infoText: {
			fontSize: 14,
			color: colors.infoText,
			textAlign: "center",
		},
		previewContainer: {
			marginBottom: 24,
			borderRadius: 16,
			overflow: "hidden",
			borderWidth: 2,
			borderColor: colors.border,
		},
		previewImage: {
			width: "100%",
			height: 400,
			resizeMode: "contain",
			backgroundColor: colors.imageBackground,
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
			color: colors.secondary,
			marginTop: 12,
		},
		primaryButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			height: 56,
			backgroundColor: colors.primary,
			borderRadius: 12,
		},
		primaryButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: "#FFFFFF",
		},
		secondaryButton: {
			height: 56,
			borderRadius: 12,
			borderColor: colors.primary,
			borderWidth: 1,
			justifyContent: "center",
			alignItems: "center",
		},
		secondaryButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.primary,
		},
	});
