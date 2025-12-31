import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeftRight } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";
import { Member } from "@shared/api/types/members";

export default function LoggedMemberIsland({ loggedMember }: { loggedMember?: Member }) {
	const router = useRouter();
	const { activityId } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const handleChangeLoggedMember = () => {
		router.replace({
			pathname: "/(tabs)/(activities)/[activityId]/who-are-you",
			params: {
				activityId: String(activityId),
			},
		});
	};

	if (!loggedMember) {
		return null;
	}

	return (
		<TouchableOpacity onPress={handleChangeLoggedMember} activeOpacity={0.8} style={styles.container}>
			<View style={styles.memberContainer}>
				<Text style={styles.info}>Jesteś</Text>
				<Text style={styles.memberText}>{loggedMember.name}</Text>
			</View>
			<ArrowLeftRight size={18} color={colors.text} />
		</TouchableOpacity>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			position: "absolute",
			left: 24,
			bottom: 24,
			flexDirection: "row",
			alignItems: "center",
			maxWidth: "50%",
			gap: 12,
			backgroundColor: colors.background,
			borderWidth: 1,
			borderColor: colors.primary,
			borderRadius: 12,
			paddingVertical: 12,
			paddingHorizontal: 16,
			elevation: 4,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.25,
			shadowRadius: 3.84,
		},
		info: {
			color: colors.secondary,
			fontSize: 12,
		},
		memberContainer: {
			flexDirection: "column",
			maxWidth: "80%",
		},
		memberText: {
			color: colors.text,
			fontWeight: "600",
			fontSize: 14,
		},
	});
