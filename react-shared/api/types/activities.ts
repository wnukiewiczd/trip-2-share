import { Member } from "./members";

export interface Activity {
	id: string;
	title: string;
	date: string;
	status: string;
	members: Member[];
}

export interface ActivityRequest {
	title: string;
	date: string;
	status?: string;
	members_ids: string[];
}
