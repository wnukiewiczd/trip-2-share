import { useTheme } from "@/theme/theme-provider";
import { Member } from "@shared/api/types/members";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface MemberNameDisplayProps {
	member: Pick<Member, "first_name" | "last_name" | "nickname">;
}

export default function MemberNameDisplay({ member }: MemberNameDisplayProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const hasFullName = member.first_name || member.last_name;

	if (!member.nickname && !hasFullName) {
		return null;
	}

	if (!hasFullName) {
		return <Text style={styles.nickname}>{member.nickname}</Text>;
	}

	return (
		<View>
			<Text style={styles.nickname}>{member.nickname}</Text>
			<Text style={styles.fullName}>@{[member.first_name, member.last_name].filter(Boolean).join(" ")}</Text>
		</View>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		nickname: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		fullName: {
			fontSize: 14,
			color: colors.textSecondary,
		},
	});
