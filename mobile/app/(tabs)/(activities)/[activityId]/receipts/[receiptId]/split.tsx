import AddMemberButton from "@/components/buttons/add-member-button";
import ProductSplitModal, { MemberSplit } from "@/components/modals/product-split-modal";
import ReceiptPercentageSplitView from "@/components/views/receipt-percentage-split-view";
import { useTheme } from "@/theme/theme-provider";
import { handleNumericInput, parseNumberToDB } from "@/utils/helpers/form-helper-methods";
import { getActivity, updateActivity } from "@shared/api/services/activity-service";
import { createMember } from "@shared/api/services/member-service";
import { getReceipt, updateReceipt } from "@shared/api/services/receipt-service";
import { Member } from "@shared/api/types/members";
import { Product, Receipt } from "@shared/api/types/receipts";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Check } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, Alert, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

enum SplitMode {
	Custom = "custom",
	Percentage = "percentage",
}

interface SplitData {
	[productId: string]: MemberSplit;
}

interface PercentageSplitData {
	[memberId: string]: number;
}

export default function SplitCosts() {
	const router = useRouter();
	const { activityId, receiptId, logged_as_member } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [receipt, setReceipt] = useState<Receipt | null>(null);
	const [members, setMembers] = useState<Member[]>([]);
	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);

	const [splitMode, setSplitMode] = useState<SplitMode>(SplitMode.Custom);
	const [splitData, setSplitData] = useState<SplitData>({});
	const [percentageSplitData, setPercentageSplitData] = useState<PercentageSplitData>({});

	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
	const [modalVisible, setModalVisible] = useState(false);

	const fetchData = async () => {
		try {
			setLoading(true);
			const [fetchedReceipt, fetchedActivity] = await Promise.all([getReceipt(String(receiptId)), getActivity(String(activityId))]);

			setReceipt(fetchedReceipt);
			setMembers(fetchedActivity.members || []);
			setProducts(fetchedReceipt.products);

			if (Object.keys(percentageSplitData).length === 0) {
				const equalPercentage = parseNumberToDB(100 / (fetchedActivity.members?.length || 1));
				const initialPercentageSplit: PercentageSplitData = {};

				fetchedActivity.members?.forEach((member, index) => {
					if (index === (fetchedActivity.members?.length || 0) - 1) {
						const assignedPercentage = equalPercentage * ((fetchedActivity.members?.length || 1) - 1);
						initialPercentageSplit[member.id] = parseNumberToDB(100 - assignedPercentage);
					} else {
						initialPercentageSplit[member.id] = equalPercentage;
					}
				});

				setPercentageSplitData(initialPercentageSplit);
			}
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się pobrać danych",
			});
			router.back();
		} finally {
			setLoading(false);
		}
	};

	useFocusEffect(
		React.useCallback(() => {
			fetchData();
		}, [receiptId, activityId])
	);

	const handleAddMember = async (firstName: string, lastName: string, nickname: string) => {
		if (!activityId || typeof activityId !== "string") return;

		try {
			const newMember = await createMember({
				first_name: firstName || undefined,
				last_name: lastName || undefined,
				nickname,
			});

			const updatedMemberIds = [...members.map((m) => m.id), newMember.id];

			await updateActivity(String(activityId), {
				title: receipt!.title,
				date: receipt!.date,
				members_ids: updatedMemberIds,
			});

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Uczestnik został dodany",
			});

			const [fetchedReceipt, fetchedActivity] = await Promise.all([getReceipt(String(receiptId)), getActivity(String(activityId))]);

			setReceipt(fetchedReceipt);
			setMembers(fetchedActivity.members || []);
			setProducts(fetchedReceipt.products);
		} catch (error) {
			console.error("Error adding member:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się dodać uczestnika",
			});
		}
	};

	const calculateMemberTotal = (memberId: string): number => {
		if (splitMode === SplitMode.Percentage) {
			const totalReceiptCost = receipt?.total || 0;
			const memberPercentage = percentageSplitData[memberId] || 0;
			const memberCost = (memberPercentage / 100) * totalReceiptCost;

			return parseNumberToDB(memberCost);
		}

		const total = products.reduce((total, product) => {
			const memberData = splitData[product.id]?.[memberId];
			if (memberData?.quantity > 0) {
				const costPerUnit = product.price / product.quantity;
				total += costPerUnit * memberData.quantity;
			}
			return total;
		}, 0);

		return parseNumberToDB(total);
	};

	const isProductFullySplit = (productId: string): boolean => {
		const product = products.find((p) => p.id === productId);
		if (!product) return false;

		const assignedQuantity = getAssignedQuantity(productId);
		return parseNumberToDB(assignedQuantity) === parseNumberToDB(product.quantity);
	};

	const getAssignedQuantity = (productId: string): number => {
		const productSplit = splitData[productId] || {};
		return Object.values(productSplit).reduce((sum, data) => sum + data.quantity, 0);
	};

	const openSplitModal = (product: Product) => {
		setSelectedProduct(product);
		setModalVisible(true);
	};

	const closeSplitModal = () => {
		setModalVisible(false);
		setSelectedProduct(null);
	};

	const handleSaveSplit = (productSplitData: MemberSplit) => {
		if (!selectedProduct) return;

		setSplitData({ ...splitData, [selectedProduct.id]: productSplitData });
		closeSplitModal();
	};

	const handleApplyPercentageSplit = (newPercentageSplit: PercentageSplitData) => {
		setPercentageSplitData(newPercentageSplit);
		Toast.show({
			type: "success",
			text1: "Sukces",
			text2: "Podział procentowy został zastosowany",
		});
	};

	const saveAndNavigate = async () => {
		try {
			if (!receipt || !activityId) {
				Toast.show({
					type: "error",
					text1: "Błąd",
					text2: "Brak wymaganych danych",
				});
				return;
			}

			const updatedData = {
				activity_id: String(activityId),
				title: receipt.title || "",
				business_name: receipt.business_name || "",
				date: receipt.date || new Date().toISOString(),
				payer_id: receipt.payer_id || "",
				total: receipt.total || 0,
				products: receipt.products || [],
				is_divided: true,
			};

			await updateReceipt(String(receiptId), updatedData);

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Podział kosztów został zapisany",
			});
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się zapisać podziału",
			});
		}
	};

	const renderProduct = ({ item }: { item: Product }) => {
		const isSplit = isProductFullySplit(item.id);
		const assigned = getAssignedQuantity(item.id);

		return (
			<TouchableOpacity
				style={[styles.productCard, isSplit && styles.productCardComplete]}
				onPress={() => openSplitModal(item)}
				activeOpacity={0.7}
			>
				<View style={styles.productHeader}>
					<Text style={styles.productName}>{item.name}</Text>
					{isSplit && (
						<View style={styles.checkIcon}>
							<Check color={colors.onPrimary} size={16} />
						</View>
					)}
				</View>

				<View style={styles.productDetails}>
					<Text style={styles.productQuantity}>
						{handleNumericInput(parseNumberToDB(assigned).toFixed(2))} / {handleNumericInput(parseNumberToDB(item.quantity).toFixed(2))}{" "}
						szt.
					</Text>
					<View style={styles.summaryAmountContainer}>
						<Text style={styles.summaryAmountLabel}>Suma</Text>
						<Text style={styles.productPrice}>{handleNumericInput(parseNumberToDB(item.total).toFixed(2))} zł</Text>
					</View>
				</View>

				{isSplit ? (
					<View style={styles.productSuccess}>
						<Text style={styles.productSuccessText}>Produkt został podzielony</Text>
					</View>
				) : (
					<View style={styles.productWarning}>
						<Text style={styles.productWarningText}>Ta pozycja nie została jeszcze podzielona</Text>
					</View>
				)}
			</TouchableOpacity>
		);
	};

	const renderMemberSummary = ({ item }: { item: Member }) => {
		const total = calculateMemberTotal(item.id);
		const percentage = percentageSplitData[item.id] || 0;

		return (
			<View style={styles.summaryItem}>
				<View style={styles.summaryAvatar}>
					<Text style={styles.summaryAvatarText}>{item.first_name?.charAt(0).toUpperCase() || item.nickname.charAt(0).toUpperCase()}</Text>
				</View>
				<View style={styles.summaryInfo}>
					<Text style={styles.summaryName}>
						{item.first_name} {item.last_name}
					</Text>
					<Text style={styles.memberNickname}>@{item.nickname}</Text>
					{splitMode === SplitMode.Percentage && (
						<Text style={styles.memberPercentage}>{handleNumericInput(parseNumberToDB(percentage).toFixed(2))}%</Text>
					)}
				</View>
				<View style={styles.summaryAmountContainer}>
					<Text style={styles.summaryAmountLabel}>Do zapłaty</Text>
					<Text style={styles.summaryAmount}>{handleNumericInput(parseNumberToDB(total).toFixed(2))} zł</Text>
				</View>
			</View>
		);
	};

	if (loading) {
		return (
			<View style={[styles.container, styles.centered]}>
				<ActivityIndicator size="large" color={colors.primary} />
				<Text style={styles.loadingText}>Ładowanie danych...</Text>
			</View>
		);
	}

	if (!receipt || members.length === 0) {
		return (
			<View style={[styles.container, styles.centered]}>
				<Text style={styles.loadingText}>Brak danych do wyświetlenia</Text>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Podział kosztów</Text>
				<View style={{ width: 24 }} />
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Podsumowanie uczestników</Text>
					<FlatList data={members} renderItem={renderMemberSummary} keyExtractor={(item) => item.id} scrollEnabled={false} />
					<AddMemberButton onMemberAdd={handleAddMember} />
				</View>

				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Sposób podziału paragonu</Text>
					<View style={styles.splitModeContainer}>
						<TouchableOpacity
							style={[styles.splitModeOption, splitMode === SplitMode.Custom && styles.splitModeOptionActive]}
							onPress={() => setSplitMode(SplitMode.Custom)}
							activeOpacity={0.7}
						>
							<Text style={[styles.splitModeText, splitMode === SplitMode.Custom && styles.splitModeTextActive]}>Ręczny podział</Text>
						</TouchableOpacity>

						<TouchableOpacity
							style={[styles.splitModeOption, splitMode === SplitMode.Percentage && styles.splitModeOptionActive]}
							onPress={() => setSplitMode(SplitMode.Percentage)}
							activeOpacity={0.7}
						>
							<Text style={[styles.splitModeText, splitMode === SplitMode.Percentage && styles.splitModeTextActive]}>
								Podział procentowy
							</Text>
						</TouchableOpacity>
					</View>
				</View>

				{splitMode === SplitMode.Custom && (
					<>
						<View style={styles.section}>
							<Text style={styles.sectionTitle}>Produkty do podziału</Text>
							{products.length > 0 ? (
								<FlatList data={products} renderItem={renderProduct} keyExtractor={(item) => item.id} scrollEnabled={false} />
							) : (
								<View style={styles.emptyState}>
									<Text style={styles.emptyText}>Brak produktów do podziału</Text>
								</View>
							)}
						</View>
						<ProductSplitModal
							visible={modalVisible}
							product={selectedProduct}
							members={members}
							initialSplit={selectedProduct ? splitData[selectedProduct.id] || {} : {}}
							onClose={closeSplitModal}
							onSave={handleSaveSplit}
						/>
					</>
				)}

				{splitMode === SplitMode.Percentage && (
					<View style={styles.section}>
						<ReceiptPercentageSplitView
							members={members}
							totalAmount={receipt?.total || 0}
							initialPercentages={percentageSplitData}
							onApply={handleApplyPercentageSplit}
						/>
					</View>
				)}
			</ScrollView>
		</View>
	);
}

const makeStyles = (colors: any) =>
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
			flex: 1,
			textAlign: "center",
		},
		content: {
			flex: 1,
			padding: 16,
		},
		section: {
			marginBottom: 24,
		},
		sectionTitle: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 12,
		},
		splitModeContainer: {
			flexDirection: "row",
			gap: 12,
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 4,
			borderWidth: 1,
			borderColor: colors.border,
		},
		splitModeOption: {
			flex: 1,
			paddingVertical: 16,
			paddingHorizontal: 12,
			borderRadius: 8,
			alignItems: "center",
			justifyContent: "center",
			backgroundColor: "transparent",
		},
		splitModeOptionActive: {
			backgroundColor: colors.primary,
		},
		splitModeText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			textAlign: "center",
		},
		splitModeTextActive: {
			color: colors.onPrimary,
		},
		productCard: {
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 12,
			borderWidth: 2,
			borderColor: colors.border,
		},
		productCardComplete: {
			borderColor: colors.success,
			backgroundColor: colors.success + "20",
		},
		productHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 8,
		},
		productName: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			flex: 1,
		},
		checkIcon: {
			width: 24,
			height: 24,
			borderRadius: 12,
			backgroundColor: colors.success,
			justifyContent: "center",
			alignItems: "center",
		},
		productDetails: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
		},
		productQuantity: {
			fontSize: 14,
			color: colors.textSecondary,
		},
		productPrice: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.primary,
		},
		productWarning: {
			marginTop: 8,
			paddingTop: 8,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		productWarningText: {
			fontSize: 12,
			color: colors.error,
			fontWeight: "500",
		},
		productSuccess: {
			marginTop: 8,
			paddingTop: 8,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		productSuccessText: {
			fontSize: 12,
			color: colors.success,
			fontWeight: "500",
		},
		summaryItem: {
			flexDirection: "row",
			alignItems: "center",
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 12,
			borderWidth: 1,
			borderColor: colors.border,
		},
		summaryAvatar: {
			width: 40,
			height: 40,
			borderRadius: 20,
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
			marginRight: 12,
		},
		summaryAvatarText: {
			fontSize: 16,
			fontWeight: "600",
			color: "#FFFFFF",
		},
		summaryInfo: {
			flex: 1,
		},
		summaryName: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 2,
		},
		memberNickname: {
			fontSize: 14,
			color: colors.textSecondary,
		},
		memberPercentage: {
			fontSize: 12,
			fontWeight: "600",
			color: colors.primary,
			marginTop: 2,
		},
		summaryAmountContainer: {
			alignItems: "flex-end",
		},
		summaryAmountLabel: {
			fontSize: 12,
			color: colors.textSecondary,
			marginBottom: 2,
		},
		summaryAmount: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.success,
		},
		emptyState: {
			paddingVertical: 32,
			alignItems: "center",
		},
		emptyText: {
			fontSize: 14,
			color: colors.textSecondary,
			textAlign: "center",
		},
	});
