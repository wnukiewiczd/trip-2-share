import { createContext, useContext, PropsWithChildren, useEffect, useState, useCallback } from "react";
import { AppState, AppStateStatus } from "react-native";
import { authStorage, authEvents } from "@shared/api/utils/auth-storage";

type AuthContextType = {
	isLoggedIn: boolean;
	isLoading: boolean;
	logInAuth: () => void;
	logOutAuth: () => void;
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

export function AuthProvider({ children }: PropsWithChildren) {
	const [isLoggedIn, setIsLoggedIn] = useState(false);
	const [isLoading, setIsLoading] = useState(true);

	const checkAuth = useCallback(async () => {
		try {
			const idToken = await authStorage.getToken();
			const refreshToken = await authStorage.getRefreshToken();
			const hasTokens = !!idToken && !!refreshToken;

			if (!hasTokens) {
				await authStorage.clearCurrentUserCredentials();
			}

			setIsLoggedIn(hasTokens);
		} catch (error) {
			console.error("Error checking auth:", error);
			logOutAuth();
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

	useEffect(() => {
		const unsubscribe = authEvents.on(() => {
			console.log("Session expired event received, logging out");
			setIsLoggedIn(false);
		});

		return unsubscribe;
	}, []);

	const logInAuth = () => {
		setIsLoggedIn(true);
	};

	const logOutAuth = () => {
		authStorage.clearCurrentUserCredentials();
		setIsLoggedIn(false);
	};

	return <AuthContext.Provider value={{ isLoggedIn, isLoading, logInAuth, logOutAuth, checkAuth }}>{children}</AuthContext.Provider>;
}
