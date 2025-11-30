import { Member } from "@shared/api/types/members";

export const getMemberNameLabel = (member: Member): string => {
	let label = member.nickname;
	if (member.first_name || member.last_name) {
		const fullName = [member.first_name, member.last_name].filter(Boolean).join(" ");
		label += ` @${fullName}`;
	}
	return label;
};
