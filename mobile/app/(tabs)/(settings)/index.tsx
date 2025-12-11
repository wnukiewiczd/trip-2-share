import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useTheme } from "@/theme/theme-provider";
import ThemeSelectView from "@/components/views/theme-select-view";
import UserCardView from "@/components/views/user-card-view";
import LogoutButton from "@/components/buttons/logout-button";

export default function Settings() {
    const { colors } = useTheme();
    const styles = makeStyles(colors);

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <Text style={styles.title}>Ustawienia</Text>
                <Text style={styles.subtitle}>Zarządzaj swoim kontem i preferencjami</Text>
            </View>

            <View style={styles.content}>
                <UserCardView />
                <ThemeSelectView />
                <LogoutButton />
                <Text style={styles.versionText}>Wersja 1.0.0</Text>
            </View>
        </ScrollView>
    );
}

const makeStyles = (colors: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        header: {
            paddingHorizontal: 20,
            paddingTop: 24,
            paddingBottom: 16,
            borderBottomWidth: 1,
        },
        title: {
            fontSize: 28,
            fontWeight: "bold",
            marginBottom: 4,
            color: colors.text,
        },
        subtitle: {
            fontSize: 16,
            color: colors.textSecondary,
        },
        content: {
            padding: 20,
        },
        versionText: {
            textAlign: "center",
            marginTop: 16,
            fontSize: 14,
            color: colors.textSecondary,
        },
    });
