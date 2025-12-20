import { CurrentUser } from "@shared/api/types/firebase";
import { authStorage } from "@shared/api/utils/auth-storage";
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useState } from "react";
import { AppState, AppStateStatus } from "react-native";

type AuthContextType = {
	isLoggedIn: boolean;
	isLoading: boolean;
	currentUser: CurrentUser | null;
	logInAuth: (user: CurrentUser) => Promise<void>;
	updateUser: (user: CurrentUser) => Promise<void>;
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
		authStorage.setLogOutHandler(() => {
			setIsLoggedIn(false);
		});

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
		setCurrentUser(user);
		setIsLoggedIn(true);
		await authStorage.saveUser(user);
	};
	const updateUser = async (user: CurrentUser) => {
		setCurrentUser(user);
		await authStorage.saveUser(user);
	};

	const logOutAuth = async () => {
		setCurrentUser(null);
		setIsLoggedIn(false);
		await authStorage.clearCurrentUserCredentials();
	};

	return (
		<AuthContext.Provider value={{ isLoggedIn, isLoading, currentUser, logInAuth, updateUser, logOutAuth, checkAuth }}>
			{children}
		</AuthContext.Provider>
	);
}
