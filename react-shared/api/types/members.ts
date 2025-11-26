export interface Member {
	id: string;
	first_name: string | null;
	last_name: string | null;
	nickname: string;
}

export interface MemberRequest {
	first_name?: string | null;
	last_name?: string | null;
	nickname: string;
}
