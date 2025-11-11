import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { ArrowLeft, Calendar, User, Split } from "lucide-react-native";
import { Picker } from "@react-native-picker/picker";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import {
  getReceipt,
  updateReceipt,
} from "@shared/api/services/receipt-service";
import { getActivity } from "@shared/api/services/activity-service";
import { Receipt, Product } from "@shared/api/types/receipts";
import { Member } from "@shared/api/types/members";
import Toast from "react-native-toast-message";

const makeStyles = (colors: ThemePallete) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    centered: {
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      marginTop: 12,
      fontSize: 14,
      color: colors.textSecondary,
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
      padding: 16,
    },
    card: {
      backgroundColor: colors.background,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    receiptHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 24,
    },
    receiptIconContainer: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.success + "20",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 16,
    },
    receiptIcon: {
      fontSize: 32,
    },
    receiptTitleContainer: {
      flex: 1,
    },
    receiptName: {
      fontSize: 20,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 4,
    },
    receiptStore: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    detailsGrid: {
      gap: 16,
      marginBottom: 20,
    },
    detailItem: {
      gap: 8,
    },
    detailLabel: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    detailLabelText: {
      fontSize: 12,
      fontWeight: "500",
      color: colors.textSecondary,
    },
    detailValue: {
      fontSize: 16,
      color: colors.text,
    },
    pickerButton: {
      height: 44,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      justifyContent: "center",
      backgroundColor: colors.background,
    },
    pickerButtonText: {
      fontSize: 16,
      color: colors.text,
    },
    picker: {
      height: 150,
    },
    splitButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 48,
      backgroundColor: colors.primary,
      borderRadius: 8,
      marginBottom: 16,
    },
    splitButtonText: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.onPrimary,
    },
    productsHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    productsTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.text,
    },
    editButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.primary,
      padding: 8,
      borderRadius: 8,
    },
    editButtonText: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.onPrimary,
    },
    productItem: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 12,
    },
    productInfo: {
      flex: 1,
    },
    productName: {
      fontSize: 16,
      color: colors.text,
      marginBottom: 4,
    },
    productQuantity: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    productTotal: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.text,
    },
    productSeparator: {
      height: 1,
      backgroundColor: colors.border,
    },
    totalContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: 16,
      marginTop: 16,
      borderTopWidth: 2,
      borderTopColor: colors.border,
    },
    totalLabel: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.text,
    },
    totalAmount: {
      fontSize: 24,
      fontWeight: "700",
      color: colors.primary,
    },
  });

export default function ReceiptDetails() {
  const router = useRouter();
  const { activityId, receiptId } = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPicker, setShowPicker] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const fetchedReceipt = await getReceipt(String(receiptId));
      const fetchedActivity = await getActivity(String(activityId));
      let productsArray: Product[] = [];
      if (typeof fetchedReceipt.products === "string") {
        try {
          productsArray = JSON.parse(fetchedReceipt.products);
        } catch (e) {
          productsArray = [];
        }
      } else if (Array.isArray(fetchedReceipt.products)) {
        productsArray = fetchedReceipt.products;
      }

      setReceipt({
        ...fetchedReceipt,
        products: productsArray,
      });
      setMembers(fetchedActivity.members || []);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Nie udało się pobrać paragonu",
      });
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchData();
    }, [receiptId, activityId])
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pl-PL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("pl-PL", {
      style: "currency",
      currency: "PLN",
    }).format(amount);
  };

  const handlePayerChange = async (memberId: string) => {
    if (!receipt) return;

    try {
      await updateReceipt(String(receiptId), {
        payer_id: memberId,
      });

      setReceipt({ ...receipt, payer_id: memberId });
      setShowPicker(false);

      Toast.show({
        type: "success",
        text1: "Sukces",
        text2: "Zaktualizowano płatnika",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Błąd",
        text2: "Nie udało się zaktualizować płatnika",
      });
    }
  };

  const handleSplitCosts = () => {
    router.push(
      `/(tabs)/(activities)/${activityId}/receipts/${receiptId}/split`
    );
  };

  const handleEdit = () => {
    router.push(
      `/(tabs)/(activities)/${activityId}/receipts/${receiptId}/edit`
    );
  };

  const getPayerName = () => {
    if (!receipt?.payer_id) return "Nie wybrano";
    const payer = members.find((m) => m.id === receipt.payer_id);
    return payer ? `${payer.first_name} ${payer.last_name}` : "Nie wybrano";
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <View style={styles.productItem}>
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productQuantity}>
          {item.quantity} × {formatCurrency(item.price)}
        </Text>
      </View>
      <Text style={styles.productTotal}>{formatCurrency(item.total)}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Ładowanie paragonu...</Text>
      </View>
    );
  }

  if (!receipt) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.loadingText}>Nie znaleziono paragonu</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ArrowLeft color={colors.primary} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Szczegóły paragonu</Text>
        <TouchableOpacity onPress={handleEdit} style={styles.editButton}>
          <Text style={styles.editButtonText}>Edytuj</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.receiptHeader}>
            <View style={styles.receiptIconContainer}>
              <Text style={styles.receiptIcon}>🧾</Text>
            </View>
            <View style={styles.receiptTitleContainer}>
              <Text style={styles.receiptName}>{receipt.title}</Text>
              {receipt.business_name ? (
                <Text style={styles.receiptStore}>{receipt.business_name}</Text>
              ) : null}
            </View>
          </View>

          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <View style={styles.detailLabel}>
                <Calendar color={colors.textSecondary} size={16} />
                <Text style={styles.detailLabelText}>Data zakupu</Text>
              </View>
              <Text style={styles.detailValue}>{formatDate(receipt.date)}</Text>
            </View>

            <View style={styles.detailItem}>
              <View style={styles.detailLabel}>
                <User color={colors.textSecondary} size={16} />
                <Text style={styles.detailLabelText}>Zapłacił</Text>
              </View>

              <TouchableOpacity
                style={styles.pickerButton}
                onPress={() => setShowPicker(!showPicker)}
              >
                <Text style={styles.pickerButtonText}>{getPayerName()}</Text>
              </TouchableOpacity>

              {showPicker && (
                <Picker
                  selectedValue={receipt.payer_id || ""}
                  onValueChange={(value: string) => handlePayerChange(value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Wybierz płatnika" value="" />
                  {members.map((member) => (
                    <Picker.Item
                      key={member.id}
                      label={`${member.first_name} ${member.last_name}`}
                      value={member.id}
                    />
                  ))}
                </Picker>
              )}
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.splitButton}
          onPress={handleSplitCosts}
          activeOpacity={0.7}
        >
          <Split color={colors.onPrimary} size={18} />
          <Text style={styles.splitButtonText}>Podziel koszty</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <View style={styles.productsHeader}>
            <Text style={styles.productsTitle}>
              Produkty ({receipt.products.length})
            </Text>
          </View>

          {receipt.products.length > 0 ? (
            <FlatList
              data={receipt.products}
              renderItem={renderProduct}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => (
                <View style={styles.productSeparator} />
              )}
            />
          ) : (
            <View>
              <Text style={styles.loadingText}>Brak produktów</Text>
            </View>
          )}

          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Suma</Text>
            <Text style={styles.totalAmount}>
              {formatCurrency(receipt.total)}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
