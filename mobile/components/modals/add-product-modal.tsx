import React, { useState, useEffect } from "react";
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, } from "react-native";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";

interface AddProductModalProps {
    visible: boolean;
    onClose: () => void;
    onAdd: (name: string, quantity: number, price: number) => void;
    formatCurrency: (amount: number) => string;
}

export default function AddProductModal({
    visible,
    onClose,
    onAdd,
    formatCurrency,
}: AddProductModalProps) {
    const { colors } = useTheme();
    const styles = makeStyles(colors);
    const [productName, setProductName] = useState("");
    const [productQuantity, setProductQuantity] = useState("1");
    const [productPrice, setProductPrice] = useState("0");

    useEffect(() => {
        if (visible) {
            setProductName("");
            setProductQuantity("1");
            setProductPrice("0");
        }
    }, [visible]);

    const handleAdd = () => {
        if (productName.trim()) {
            const quantity = parseFloat(productQuantity) || 0;
            const price = parseFloat(productPrice) || 0;
            onAdd(productName.trim(), quantity, price);
            handleClose();
        }
    };

    const handleClose = () => {
        setProductName("");
        setProductQuantity("1");
        setProductPrice("0");
        onClose();
    };

    const totalPrice = (parseFloat(productQuantity) || 0) * (parseFloat(productPrice) || 0);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.overlay}
            >
                <TouchableOpacity
                    style={styles.backdrop}
                    activeOpacity={1}
                    onPress={handleClose}
                />
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Dodaj nowy produkt</Text>
                        <TouchableOpacity onPress={handleClose}>
                            <Text style={styles.closeButton}>✕</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView style={styles.content}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Nazwa produktu</Text>
                            <TextInput
                                style={styles.input}
                                value={productName}
                                onChangeText={setProductName}
                                placeholder="Nazwa produktu"
                                placeholderTextColor={colors.textSecondary}
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Ilość</Text>
                            <TextInput
                                style={styles.input}
                                value={productQuantity}
                                onChangeText={setProductQuantity}
                                keyboardType="numeric"
                                placeholder="1"
                                placeholderTextColor={colors.textSecondary}
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Cena jedn.</Text>
                            <TextInput
                                style={styles.input}
                                value={productPrice}
                                onChangeText={setProductPrice}
                                keyboardType="decimal-pad"
                                placeholder="0.00"
                                placeholderTextColor={colors.textSecondary}
                            />
                        </View>
                        <View style={styles.totalContainer}>
                            <Text style={styles.totalLabel}>Suma</Text>
                            <Text style={styles.totalValue}>{formatCurrency(totalPrice)}</Text>
                        </View>
                    </ScrollView>
                    <View style={styles.footer}>
                        <TouchableOpacity
                            style={[styles.button, styles.cancelButton]}
                            onPress={handleClose}
                        >
                            <Text style={styles.cancelButtonText}>Anuluj</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.button, styles.addButton]}
                            onPress={handleAdd}
                        >
                            <Text style={styles.addButtonText}>Dodaj produkt</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const makeStyles = (colors: ThemePallete) =>
    StyleSheet.create({
        overlay: {
            flex: 1,
            justifyContent: "flex-end",
        },
        backdrop: {
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
        },
        container: {
            backgroundColor: colors.background,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            maxHeight: "80%",
        },
        header: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            padding: 20,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
        },
        title: {
            fontSize: 20,
            fontWeight: "600",
            color: colors.text,
        },
        closeButton: {
            fontSize: 24,
            color: colors.textSecondary,
        },
        content: {
            padding: 20,
        },
        inputGroup: {
            marginBottom: 16,
        },
        label: {
            fontSize: 14,
            fontWeight: "500",
            color: colors.textSecondary,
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
        totalContainer: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: 16,
            paddingHorizontal: 12,
            backgroundColor: colors.background,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.border,
        },
        totalLabel: {
            fontSize: 16,
            fontWeight: "500",
            color: colors.textSecondary,
        },
        totalValue: {
            fontSize: 20,
            fontWeight: "700",
            color: colors.primary,
        },
        footer: {
            flexDirection: "row",
            gap: 12,
            padding: 20,
            borderTopWidth: 1,
            borderTopColor: colors.border,
        },
        button: {
            flex: 1,
            height: 48,
            borderRadius: 8,
            justifyContent: "center",
            alignItems: "center",
        },
        cancelButton: {
            backgroundColor: colors.background,
            borderWidth: 1,
            borderColor: colors.border,
        },
        cancelButtonText: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.textSecondary,
        },
        addButton: {
            backgroundColor: colors.primary,
        },
        addButtonText: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.onPrimary,
        },
    });
