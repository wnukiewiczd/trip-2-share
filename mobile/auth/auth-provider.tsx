import { createContext, useContext, PropsWithChildren, useEffect, useState, useCallback } from "react";
import { storage } from "@shared/storage";
import { AppState, AppStateStatus } from "react-native";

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
			const idToken = await storage.getItem("idToken");
			const refreshToken = await storage.getItem("refreshToken");
			const hasTokens = !!idToken && !!refreshToken;

			if (!hasTokens) {
				await storage.removeItem("idToken");
				await storage.removeItem("refreshToken");
			}

			setIsLoggedIn(hasTokens);
		} catch (error) {
			console.error("Error checking auth:", error);
			setIsLoggedIn(false);
			await storage.removeItem("idToken");
			await storage.removeItem("refreshToken");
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

	const logInAuth = () => {
		setIsLoggedIn(true);
	};

	const logOutAuth = () => {
		setIsLoggedIn(false);
	};

	return <AuthContext.Provider value={{ isLoggedIn, isLoading, logInAuth, logOutAuth, checkAuth }}>{children}</AuthContext.Provider>;
}
