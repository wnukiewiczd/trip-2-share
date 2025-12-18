import { useTheme } from "@/theme/theme-provider";
import { Member } from "@shared/api/types/members";
import React from "react";
import { StyleSheet, Text } from "react-native";

export default function MemberNameDisplay({ member }: { member: Member }) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	if (!member.name) {
		return null;
	}

	return <Text style={styles.name}>{member.name}</Text>;
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		name: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
	});
