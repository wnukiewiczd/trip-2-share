import { Member } from "../api/types/members";

export const getMemberInlineDisplayName = (member: Member) => {
	return member.name;
};
