import BackendClient from "../clients/backend-client";

export interface CreateMemberRequest {
  first_name: string;
  last_name: string;
  nickname: string;
}

export interface CreateActivityRequest {
  title: string;
  date: string;
  status?: string;
  members_ids: string[];
}

export interface Activity {
  id: string;
  title: string;
  date: string;
  status: string;
  members: Member[];
}

export interface Member {
  id: string;
  first_name: string;
  last_name: string;
  nickname: string;
}

export enum ActivityApiEndpoints {
  Activities = "/activities/",
  Activity = "/activities",
  Members = "/members/",
}

export async function createMember(data: CreateMemberRequest) {
  return BackendClient.post<Member>({
    url: ActivityApiEndpoints.Members,
    data,
  });
}

export async function createActivity(data: CreateActivityRequest) {
  return BackendClient.post<Activity>({
    url: ActivityApiEndpoints.Activities,
    data,
  });
}

export async function getActivities() {
  return BackendClient.get<Activity[]>({
    url: ActivityApiEndpoints.Activities,
  });
}

export async function getActivity(activityId: string) {
  return BackendClient.get<Activity>({
    url: `${ActivityApiEndpoints.Activity}/${activityId}`,
  });
}

export interface UpdateActivityRequest {
  title: string;
  date: string;
  status?: string;
  members_ids: string[];
}

export async function updateActivity(
  activityId: string,
  data: UpdateActivityRequest
) {
  return BackendClient.put<Activity>({
    url: `${ActivityApiEndpoints.Activity}/${activityId}`,
    data,
  });
}
