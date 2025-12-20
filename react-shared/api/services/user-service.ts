import BackendClient from "../clients/backend-client";
import { FirebaseEndpoints } from "../types/endpoints";
import { User } from "../types/users";

interface UpdateProfileResponse {
	status: number;
	message: string;
	data: User;
}

export async function updateCurrentUserProfile(data: { name: string }) {
	const response = await BackendClient.post<UpdateProfileResponse>({
		url: FirebaseEndpoints.UpdateProfile,
		data,
	});

	return response.data;
}
