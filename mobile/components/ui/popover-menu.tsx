import { useTheme } from "@/theme/theme-provider";
import React, { ReactNode } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";
import { BlurView } from "expo-blur";
import Toast from "react-native-toast-message";

export interface PopoverMenuItem {
	icon: ReactNode;
	label: string;
	onPress: () => void;
	textColor?: string;
}

interface PopoverMenuProps {
	visible: boolean;
	onClose: () => void;
	items: PopoverMenuItem[];
	anchorPosition?: { x: number; y: number };
}

export default function PopoverMenu({ visible, onClose, items, anchorPosition }: PopoverMenuProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	if (!visible) return null;

	return (
		<Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
			<TouchableWithoutFeedback onPress={onClose}>
				<BlurView intensity={20} tint="dark" style={styles.overlay}>
					<Toast />
					<TouchableWithoutFeedback>
						<View
							style={[
								styles.menuContainer,
								anchorPosition
									? {
											position: "absolute",
											left: anchorPosition.x,
											top: anchorPosition.y,
											transform: [{ translateX: -100 }, { translateY: -50 }],
									  }
									: {},
							]}
						>
							{items.map((item, index) => (
								<React.Fragment key={index}>
									{index > 0 && <View style={styles.menuDivider} />}
									<TouchableOpacity style={styles.menuItem} onPress={item.onPress} activeOpacity={0.7}>
										{item.icon}
										<Text style={[styles.menuItemText, item.textColor && { color: item.textColor }]}>{item.label}</Text>
									</TouchableOpacity>
								</React.Fragment>
							))}
						</View>
					</TouchableWithoutFeedback>
				</BlurView>
			</TouchableWithoutFeedback>
		</Modal>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		overlay: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
		},
		menuContainer: {
			backgroundColor: colors.background,
			borderRadius: 12,
			borderWidth: 1,
			borderColor: colors.border,
			paddingVertical: 8,
			minWidth: 200,
			elevation: 8,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 4 },
			shadowOpacity: 0.3,
			shadowRadius: 4.65,
		},
		menuItem: {
			flexDirection: "row",
			alignItems: "center",
			paddingVertical: 14,
			paddingHorizontal: 16,
			gap: 12,
		},
		menuItemText: {
			fontSize: 16,
			color: colors.text,
			fontWeight: "500",
		},
		menuDivider: {
			height: 1,
			backgroundColor: colors.border,
			marginHorizontal: 8,
		},
	});
