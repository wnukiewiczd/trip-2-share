import { Member } from "@shared/api/types/members";

export const getMemberNameLabel = (member: Member): string => {
	return member.name;
};
