import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Sun, Moon, SunMoon } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";
import { ThemeMode } from "@/theme/types";

interface ThemeOption {
    mode: ThemeMode;
    icon: typeof Sun | typeof Moon | typeof SunMoon;
    label: string;
}

export default function ThemeSelectView() {
    const { colors, themeMode, setThemeMode } = useTheme();
    const styles = makeStyles(colors);

    const themes: ThemeOption[] = [
        { mode: "light", icon: Sun, label: "Jasny" },
        { mode: "auto", icon: SunMoon, label: "Automatyczny" },
        { mode: "dark", icon: Moon, label: "Ciemny" },
    ];

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Motyw</Text>
            <View style={styles.themeOptions}>
                {themes.map(({ mode, icon: Icon }) => (
                    <TouchableOpacity
                        key={mode}
                        style={[
                            styles.themeOption,
                            themeMode === mode && styles.themeOptionActive,
                        ]}
                        onPress={() => setThemeMode(mode)}
                        activeOpacity={0.7}
                    >
                        <Icon
                            size={24}
                            color={themeMode === mode ? colors.primary : colors.secondary}
                        />
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const makeStyles = (colors: any) =>
    StyleSheet.create({
        container: {
            marginBottom: 24,
        },
        label: {
            fontSize: 16,
            fontWeight: "500",
            color: colors.text,
            marginBottom: 12,
        },
        themeOptions: {
            flexDirection: "row",
            gap: 12,
        },
        themeOption: {
            flex: 1,
            aspectRatio: 1,
            maxHeight: 80,
            borderRadius: 12,
            backgroundColor: colors.background,
            borderWidth: 2,
            borderColor: colors.border,
            alignItems: "center",
            justifyContent: "center",
        },
        themeOptionActive: {
            borderColor: colors.primary,
            backgroundColor: colors.primary + "10",
        },
    });
