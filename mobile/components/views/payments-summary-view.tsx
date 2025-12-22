import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { useTheme } from "@/theme/theme-provider";
import { Wallet, MoveRight, User as UserIcon, CheckCircle2, Circle } from "lucide-react-native";
import { formatNumber } from "@shared/locale/number";
import type { Member } from "@shared/api/types/members";
import { Payment } from "@shared/api/types/payments";
import { updatePayment } from "@shared/api/services/payment-service";
import { useEffect, useState } from "react";

interface PaymentsSummaryViewProps {
	payments: Payment[];
	members?: Member[];
	loggedMemberId?: string;
	onPaymentUpdate?: () => void;
	isLoading?: boolean;
}

export default function PaymentsSummaryView({
	payments,
	members,
	loggedMemberId = "",
	onPaymentUpdate,
	isLoading = false,
}: PaymentsSummaryViewProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);
	const [updatingPayment, setUpdatingPayment] = useState<string | null>(null);
	const [localPayments, setLocalPayments] = useState<Payment[]>(payments);

	useEffect(() => {
		setLocalPayments(payments);
	}, [payments]);

	const handleTogglePayment = async (payment: Payment) => {
		const previousState = [...localPayments];

		try {
			setUpdatingPayment(payment.id);

			setLocalPayments((prev) => prev.map((p) => (p.id === payment.id ? { ...p, completed: !p.completed } : p)));

			await updatePayment(payment.id, {
				completed: !payment.completed,
			});

			onPaymentUpdate?.();
		} catch (error) {
			console.error("Error updating payment:", error);
			setLocalPayments(previousState);
		} finally {
			setUpdatingPayment(null);
		}
	};

	const renderAvatar = (member: Member | undefined) => {
		return (
			<View style={[styles.avatar, { backgroundColor: colors.primary + "20" }]}>
				{member?.name ? (
					<Text style={[styles.avatarText, { color: colors.primary }]}>{member.name.charAt(0).toUpperCase()}</Text>
				) : (
					<UserIcon size={16} color={colors.primary} />
				)}
			</View>
		);
	};

	const renderPayment = (transfer: Payment, idx: number, isUserPayment: boolean) => {
		const fromUser = members?.find((p) => p.id === transfer.payer);
		const toUser = members?.find((p) => p.id === transfer.receiver);
		const isUpdating = updatingPayment === transfer.id;

		return (
			<View key={idx} style={[styles.transferCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
				<View style={styles.transferContent}>
					<View style={[styles.userSection, styles.userSectionLeft]}>
						<Text style={[styles.label, { color: colors.textSecondary }]}>OD</Text>
						<View style={styles.userInfo}>
							{renderAvatar(fromUser)}
							<Text style={[styles.userName, { color: colors.text }]} numberOfLines={1}>
								{fromUser?.name}
							</Text>
						</View>
					</View>

					<View style={styles.amountSection}>
						<Text style={[styles.amount, { color: colors.text }]}>{formatNumber(transfer.amount)}</Text>
						<MoveRight size={40} color={colors.primary} />
					</View>

					<View style={[styles.userSection, styles.userSectionRight]}>
						<Text style={[styles.label, { color: colors.textSecondary }]}>DO</Text>
						<View style={[styles.userInfo, styles.userInfoRight]}>
							<Text style={[styles.userName, { color: colors.text }]} numberOfLines={1}>
								{toUser?.name}
							</Text>
							{renderAvatar(toUser)}
						</View>
					</View>
				</View>

				{isUserPayment ? (
					<TouchableOpacity
						style={[
							styles.statusButton,
							{
								backgroundColor: transfer.completed ? colors.success + "20" : colors.background,
								borderColor: transfer.completed ? colors.success : colors.border,
							},
						]}
						onPress={() => handleTogglePayment(transfer)}
						disabled={isUpdating}
						activeOpacity={0.7}
					>
						{isUpdating ? (
							<ActivityIndicator size="small" color={colors.primary} />
						) : (
							<>
								{transfer.completed ? <CheckCircle2 size={20} color={colors.success} /> : <Circle size={20} color={colors.textSecondary} />}
								<Text
									style={[
										styles.statusText,
										{
											color: transfer.completed ? colors.success : colors.textSecondary,
										},
									]}
								>
									{transfer.completed ? "Zapłacone" : "Niezapłacone"}
								</Text>
							</>
						)}
					</TouchableOpacity>
				) : (
					<View style={styles.statusTextOnly}>
						<Text
							style={[
								styles.statusText,
								{
									color: transfer.completed ? colors.success : colors.danger,
								},
							]}
						>
							{transfer.completed ? "Zapłacone" : "Niezapłacone"}
						</Text>
					</View>
				)}
			</View>
		);
	};

	return (
		<View style={styles.container}>
			<View style={[styles.header, { backgroundColor: colors.primary + "60" }]}>
				<Wallet size={20} color={colors.primary} />
				<Text style={[styles.headerText, { color: colors.primary }]}>PLAN ROZLICZEŃ</Text>
			</View>

			{isLoading ? (
				<View style={styles.emptyContainer}>
					<ActivityIndicator size="large" color={colors.primary} />
					<Text style={[styles.emptyText, { color: colors.textSecondary }]}>Ładowanie rozliczeń...</Text>
				</View>
			) : !localPayments || localPayments.length === 0 ? (
				<View style={styles.emptyContainer}>
					<Wallet size={48} color={colors.textSecondary} opacity={0.5} />
					<Text style={[styles.emptyText, { color: colors.textSecondary }]}>Brak wyliczonych przelewów.</Text>
					<Text style={[styles.emptyText, { color: colors.textSecondary }]}>Paragony muszą być podzielone.</Text>
				</View>
			) : (
				<View style={styles.scrollContainer}>
					{(() => {
						const yourPayments = localPayments.filter((p) => p.payer === loggedMemberId || p.receiver === loggedMemberId);
						const othersPayments = localPayments.filter((p) => p.payer !== loggedMemberId && p.receiver !== loggedMemberId);

						return (
							<>
								<View style={styles.section}>
									<Text style={[styles.sectionTitle]}>Twoje rozliczenia</Text>
									{yourPayments.length > 0 ? (
										yourPayments.map((transfer, idx) => renderPayment(transfer, idx, true))
									) : (
										<Text style={{ color: colors.textSecondary, textAlign: "center" }}>Brak rozliczeń których jesteś częścią</Text>
									)}
								</View>
								<View style={styles.section}>
									<Text style={[styles.sectionTitle]}>Rozliczenia pozostałych</Text>
									{othersPayments.length > 0 ? (
										othersPayments.map((transfer, idx) => renderPayment(transfer, idx, false))
									) : (
										<Text style={{ color: colors.textSecondary, textAlign: "center" }}>Brak rozliczeń pozostałych</Text>
									)}
								</View>
							</>
						);
					})()}
				</View>
			)}
		</View>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			backgroundColor: colors.background,
			borderRadius: 16,
			borderWidth: 1,
			borderColor: colors.border,
			overflow: "hidden",
			marginBottom: 16,
		},
		header: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
			padding: 16,
		},
		headerText: {
			fontSize: 12,
			fontWeight: "600",
			letterSpacing: 1,
		},
		emptyContainer: {
			minHeight: 200,
			alignItems: "center",
			justifyContent: "center",
			padding: 16,
		},
		emptyText: {
			marginTop: 8,
			fontSize: 14,
			opacity: 0.5,
		},
		scrollContainer: {
			padding: 16,
		},
		section: {
			gap: 12,
			marginBottom: 16,
		},
		sectionTitle: {
			fontSize: 14,
			fontWeight: "700",
			marginBottom: 8,
			color: colors.primary,
		},
		transferCard: {
			padding: 16,
			borderRadius: 12,
			borderWidth: 1,
			gap: 12,
		},
		transferContent: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			gap: 12,
		},
		userSection: {
			flex: 1,
			gap: 4,
			width: "30%",
		},
		userSectionLeft: {
			alignItems: "flex-end",
		},
		userSectionRight: {
			alignItems: "flex-start",
		},
		label: {
			fontSize: 10,
			fontWeight: "500",
			letterSpacing: 0.5,
		},
		userInfo: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
		},
		userInfoRight: {
			// flexDirection: "row-reverse",
		},
		userName: {
			fontSize: 14,
			fontWeight: "700",
		},
		avatar: {
			width: 32,
			height: 32,
			borderRadius: 16,
			alignItems: "center",
			justifyContent: "center",
		},
		avatarText: {
			fontSize: 14,
			fontWeight: "700",
		},
		amountSection: {
			alignItems: "center",
			gap: 8,
		},
		amount: {
			fontSize: 12,
			fontWeight: "600",
		},
		statusButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			padding: 12,
			borderRadius: 8,
			borderWidth: 1,
			marginTop: 4,
		},
		statusText: {
			fontSize: 14,
			fontWeight: "600",
		},
		statusTextOnly: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
		},
	});
