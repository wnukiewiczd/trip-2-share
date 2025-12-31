import BackendClient from "../clients/backend-client";
import { ApiEndpoints } from "../types/endpoints";
import { Member, MemberDeletionCheck, MemberRequest } from "../types/members";

export async function createMember(data: MemberRequest) {
	return BackendClient.post<Member>({
		url: ApiEndpoints.Members,
		data,
	});
}

export async function getMember(memberId: string) {
	return BackendClient.get<Member>({
		url: ApiEndpoints.Members + memberId,
	});
}

export async function updateMember(memberId: string, data: MemberRequest) {
	return BackendClient.put<Member>({
		url: ApiEndpoints.Members + memberId,
		data,
	});
}

export async function deleteMember(memberId: string) {
	return BackendClient.delete<Member>({
		url: ApiEndpoints.Members + memberId,
	});
}

export async function checkMemberCanBeDeleted(memberId: string, activityId: string) {
	return BackendClient.get<MemberDeletionCheck>({
		url: `${ApiEndpoints.Members}${memberId}/can-delete/${activityId}`,
	});
}
