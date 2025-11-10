import React from "react";
import { TouchableOpacity, Text, StyleSheet, View } from "react-native";
import { Svg, Path } from "react-native-svg";
import { useTheme } from "@/theme/theme-provider";

interface AppleButtonProps {
  text: string;
  onClick: () => void;
  disabled?: boolean;
}

const AppleLogo = ({ color }: { color: string }) => (
  <Svg width="20" height="20" viewBox="0 0 512 512" fill={color}>
    <Path d="M349.13,136.86c-40.32,0-57.36,19.24-85.44,19.24-28.79,0-50.75-19.1-85.69-19.1-34.2,0-70.67,20.88-93.83,56.45-32.52,50.16-27,144.63,25.67,225.11,18.84,28.81,44,61.12,77,61.47h.6c28.68,0,37.2-18.78,76.67-19h.6c38.88,0,46.68,18.89,75.24,18.89h.6c33-.35,59.51-36.15,78.35-64.85,13.56-20.64,18.6-31,29-54.35-76.19-28.92-88.43-136.93-13.08-178.34-23-28.8-55.32-45.48-85.79-45.48Z" />
    <Path d="M340.25,32c-24,1.63-52,16.91-68.4,36.86-14.88,18.08-27.12,44.9-22.32,70.91h1.92c25.56,0,51.72-15.39,67-35.11C333.17,85.89,344.33,59.29,340.25,32Z" />
  </Svg>
);

export default function AppleButton({
  text,
  onClick,
  disabled = false,
}: AppleButtonProps) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const isDarkMode = colors.background === "#09090b";
  const buttonColor = "#000000";
  const textColor = "#FFFFFF";

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: buttonColor },
        disabled && styles.buttonDisabled,
      ]}
      onPress={onClick}
      disabled={disabled}
    >
      <View style={styles.content}>
        <AppleLogo color={textColor} />
        <Text style={[styles.text, { color: textColor }]}>{text}</Text>
      </View>
    </TouchableOpacity>
  );
}

const makeStyles = (colors: any) =>
  StyleSheet.create({
    button: {
      height: 48,
      borderRadius: 8,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 12,
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    content: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    text: {
      fontSize: 16,
      fontWeight: "600",
    },
  });
