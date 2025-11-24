import AsyncStorage from "@react-native-async-storage/async-storage";

const isWeb = typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export const storage = {
	getItem: async (key: string) => {
		if (isWeb) {
			return window.localStorage.getItem(key);
		} else {
			return AsyncStorage.getItem(key);
		}
	},
	setItem: async (key: string, value: string) => {
		if (isWeb) {
			window.localStorage.setItem(key, value);
		} else {
			await AsyncStorage.setItem(key, value);
		}
	},
	removeItem: async (key: string) => {
		if (isWeb) {
			window.localStorage.removeItem(key);
		} else {
			await AsyncStorage.removeItem(key);
		}
	},
};
