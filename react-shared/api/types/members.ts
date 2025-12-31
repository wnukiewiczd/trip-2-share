export interface Member {
	id: string;
	name: string;
}

export interface MemberRequest {
	name: string;
}

export interface MemberDeletionCheck {
	can_delete: boolean;
	reason: "last_member" | "is_payer" | "in_splits" | "not_found" | null;
}
