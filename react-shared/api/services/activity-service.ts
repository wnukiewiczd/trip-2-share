import BackendClient from "../clients/backend-client";

export interface MemberRequest {
  first_name?: string;
  last_name?: string;
  nickname: string;
}

export interface ActivityRequest {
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
  Members = "/members/",
}

export async function createMember(data: MemberRequest) {
  return BackendClient.post<Member>({
    url: ActivityApiEndpoints.Members,
    data,
  });
}

export async function createActivity(data: ActivityRequest) {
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
    url: ActivityApiEndpoints.Activities + activityId,
  });
}

export async function updateActivity(
  activityId: string,
  data: ActivityRequest
) {
  return BackendClient.put<Activity>({
    url: ActivityApiEndpoints.Activities + activityId,
    data,
  });
}
