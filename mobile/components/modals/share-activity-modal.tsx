import { useTheme } from "@/theme/theme-provider";
import * as Clipboard from "expo-clipboard";
import { Check, Copy, Link, Share2 } from "lucide-react-native";
import React, { useState } from "react";
import { Modal, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

interface ShareActivityModalProps {
	visible: boolean;
	onClose: () => void;
	activityTitle: string;
	linkToShare: string;
}

export default function ShareActivityModal({ visible, onClose, activityTitle, linkToShare }: ShareActivityModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);
	const [copied, setCopied] = useState(false);

	const handleCopyToClipboard = async () => {
		await Clipboard.setStringAsync(linkToShare);
		Toast.show({
			type: "success",
			text1: "Skopiowano",
			text2: "Link do aktywności został skopiowany do schowka.",
		});

		setCopied(true);
		setTimeout(() => {
			setCopied(false);
		}, 2000);
	};

	const handleNativeShare = async () => {
		try {
			await Share.share({
				message: `Dołącz do mojej aktywności "${activityTitle}"! Kliknij link: ${linkToShare}`,
				url: linkToShare,
				title: "Udostępnij aktywność",
			});
			onClose();
		} catch {
			Toast.show({
				type: "error",
				text1: "Błąd udostępniania",
				text2: "Nie udało się otworzyć okna udostępniania.",
			});
		}
	};

	return (
		<Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
			<View style={styles.overlay}>
				<View style={styles.modalContainer}>
					<View style={styles.iconContainer}>
						<Link size={48} color={colors.primary} />
					</View>

					<Text style={styles.title}>Udostępnij aktywność</Text>
					<Text style={styles.message}>
						Wyślij poniższy link, aby inni użytkownicy mogli dołączyć do aktywności o nazwie &quot;{activityTitle}&quot;.
					</Text>

					<View style={styles.linkContainer}>
						<TextInput style={styles.linkInput} value={linkToShare} editable={false} selectTextOnFocus={true} />
						<TouchableOpacity style={styles.copyButton} onPress={handleCopyToClipboard} activeOpacity={0.7}>
							{copied ? <Check size={24} color={colors.onPrimary} /> : <Copy size={24} color={colors.onPrimary} />}
						</TouchableOpacity>
					</View>

					<TouchableOpacity style={styles.nativeShareButton} onPress={handleNativeShare} activeOpacity={0.8}>
						<Share2 color={colors.onPrimary} size={24} />
						<Text style={styles.nativeShareButtonText}>Udostępnij</Text>
					</TouchableOpacity>

					<TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.8}>
						<Text style={styles.closeButtonText}>Zamknij</Text>
					</TouchableOpacity>
				</View>
				<Toast />
			</View>
		</Modal>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		overlay: {
			flex: 1,
			backgroundColor: "rgba(0, 0, 0, 0.6)",
			justifyContent: "center",
			alignItems: "center",
			padding: 24,
		},
		modalContainer: {
			backgroundColor: colors.background,
			borderRadius: 16,
			padding: 24,
			width: "100%",
			maxWidth: 400,
			alignItems: "center",
		},
		iconContainer: {
			marginBottom: 16,
		},
		title: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 8,
			textAlign: "center",
		},
		message: {
			fontSize: 14,
			color: colors.secondary,
			textAlign: "center",
			marginBottom: 24,
		},
		linkContainer: {
			flexDirection: "row",
			alignItems: "center",
			backgroundColor: colors.surface,
			borderRadius: 8,
			marginBottom: 16,
			borderWidth: 1,
			borderColor: colors.border,
		},
		linkInput: {
			flex: 1,
			paddingVertical: 12,
			paddingHorizontal: 16,
			fontSize: 12,
			color: colors.text,
			backgroundColor: colors.surface,
			borderTopLeftRadius: 8,
			borderBottomLeftRadius: 8,
		},
		copyButton: {
			backgroundColor: colors.primary,
			paddingHorizontal: 16,
			paddingVertical: 12,
			justifyContent: "center",
			alignItems: "center",
			borderTopRightRadius: 8,
			borderBottomRightRadius: 8,
		},
		nativeShareButton: {
			width: "100%",
			paddingVertical: 14,
			borderRadius: 8,
			alignItems: "center",
			flexDirection: "row",
			justifyContent: "center",
			backgroundColor: colors.primary,
			marginBottom: 12,
		},
		nativeShareButtonText: {
			color: colors.onPrimary,
			marginLeft: 10,
			fontSize: 16,
			fontWeight: "600",
		},
		closeButton: {
			width: "100%",
			paddingVertical: 12,
			borderRadius: 8,
			alignItems: "center",
			borderWidth: 1,
			borderColor: colors.border,
			backgroundColor: colors.background,
		},
		closeButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
	});
