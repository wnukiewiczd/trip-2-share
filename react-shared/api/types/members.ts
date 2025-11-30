export interface Member {
	id: string;
	first_name?: string;
	last_name?: string;
	nickname: string;
}

export interface MemberRequest {
	first_name?: string;
	last_name?: string;
	nickname: string;
}
