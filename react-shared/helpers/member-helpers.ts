import { Member } from "../api/types/members";

export const getMemberInlineDisplayName = (member: Member) => {
	const nameParts = [member.first_name, member.last_name].filter(Boolean);
	return nameParts.length > 0 ? `${member.nickname} (${nameParts.join(" ")})` : member.nickname;
};
