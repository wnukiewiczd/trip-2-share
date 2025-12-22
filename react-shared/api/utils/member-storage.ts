import { storage } from "../../storage";

class ActivityMemberStrorage {
	async setActivityMember(activityId: string, memberId: string) {
		try {
			await storage.setItem(`activity_member_${activityId}`, memberId);
		} catch (error) {
			throw error;
		}
	}

	async getActivityMember(activityId: string): Promise<string | null> {
		try {
			return await storage.getItem(`activity_member_${activityId}`);
		} catch (error) {
			return null;
		}
	}

	async clearActivityMember(activityId: string) {
		try {
			await storage.removeItem(`activity_member_${activityId}`);
		} catch (error) {
			throw error;
		}
	}
}

export const activityMemberStorage = new ActivityMemberStrorage();
