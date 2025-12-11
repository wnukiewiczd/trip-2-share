import BackendClient from "../clients/backend-client";
import { Activity, ActivityRequest } from "../types/activities";
import { ApiEndpoints } from "../types/endpoints";

export async function createActivity(data: ActivityRequest) {
	return BackendClient.post<Activity>({
		url: ApiEndpoints.Activities,
		data,
	});
}

export async function getActivities() {
	return BackendClient.get<Activity[]>({
		url: ApiEndpoints.Activities,
	});
}

export async function getActivity(activityId: string) {
	return BackendClient.get<Activity>({
		url: ApiEndpoints.Activities + activityId,
	});
}

export async function updateActivity(activityId: string, data: ActivityRequest) {
	return BackendClient.put<Activity>({
		url: ApiEndpoints.Activities + activityId,
		data,
	});
}

export async function deleteActivity(activityId: string) {
	return BackendClient.delete({
		url: ApiEndpoints.Activities + activityId,
	});
}

export async function joinActivity(activityId: string) {
	return BackendClient.post<{ activity_id: string; activity_title: string }>({
		url: ApiEndpoints.Activities + "join/",
		data: {
			activity_id: activityId,
		},
	});
}
