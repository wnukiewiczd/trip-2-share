import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Modal } from "react-native";
import { AlertTriangle } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";

interface DeleteConfirmationModalProps {
    visible: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmText?: string;
    cancelText?: string;
}

export default function DeleteConfirmationModal({
 visible,
 title,
 message,
 onConfirm,
 onCancel,
 confirmText = "Usuń",
 cancelText = "Anuluj",
}: DeleteConfirmationModalProps) {
    const { colors } = useTheme();
    const styles = makeStyles(colors);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onCancel}
        >
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    <View style={styles.iconContainer}>
                        <AlertTriangle size={48} color={colors.danger} />
                    </View>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity
                            style={[styles.button, styles.cancelButton]}
                            onPress={onCancel}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.cancelButtonText}>{cancelText}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, styles.confirmButton]}
                            onPress={onConfirm}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.confirmButtonText}>{confirmText}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const makeStyles = (colors: any) =>
    StyleSheet.create({
        overlay: {
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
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
        buttonContainer: {
            flexDirection: "row",
            gap: 12,
            width: "100%",
        },
        button: {
            flex: 1,
            paddingVertical: 12,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
        },
        cancelButton: {
            backgroundColor: colors.background,
            borderWidth: 1,
            borderColor: colors.border,
        },
        cancelButtonText: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
        },
        confirmButton: {
            backgroundColor: colors.danger,
        },
        confirmButtonText: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.onPrimary,
        },
    });