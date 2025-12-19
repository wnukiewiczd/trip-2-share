import { CurrentUser } from "@shared/api/types/firebase";
import { authStorage } from "@shared/api/utils/auth-storage";
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useState } from "react";
import { AppState, AppStateStatus } from "react-native";

type AuthContextType = {
	isLoggedIn: boolean;
	isLoading: boolean;
	currentUser: CurrentUser | null;
	logInAuth: (user: CurrentUser) => Promise<void>;
	logOutAuth: () => Promise<void>;
	checkAuth: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within AuthProvider");
	}
	return context;
}

export function useCurrentUser() {
	const context = useAuth();
	return context.currentUser;
}

export function AuthProvider({ children }: PropsWithChildren) {
	const [isLoggedIn, setIsLoggedIn] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

	const checkAuth = useCallback(async () => {
		try {
			const idToken = await authStorage.getToken();
			const refreshToken = await authStorage.getRefreshToken();
			const hasTokens = !!idToken && !!refreshToken;

			if (!hasTokens) {
				await logOutAuth();
				return;
			}
			const storedUser = await authStorage.getUser();
			setCurrentUser(storedUser);
			setIsLoggedIn(true);
		} catch (error) {
			console.error("Error checking auth:", error);
			await logOutAuth();
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		checkAuth();
	}, [checkAuth]);

	useEffect(() => {
		const subscription = AppState.addEventListener("change", (nextAppState: AppStateStatus) => {
			if (nextAppState === "active") {
				checkAuth();
			}
		});

		return () => {
			subscription.remove();
		};
	}, [checkAuth]);

	const logInAuth = async (user: CurrentUser) => {
		await authStorage.saveUser(user);
		setCurrentUser(user);
		setIsLoggedIn(true);
	};

	const logOutAuth = async () => {
		await authStorage.clearCurrentUserCredentials();
		setCurrentUser(null);
		setIsLoggedIn(false);
	};

	return (
		<AuthContext.Provider value={{ isLoggedIn, isLoading, currentUser, logInAuth, logOutAuth, checkAuth }}>{children}</AuthContext.Provider>
	);
}
