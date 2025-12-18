import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import { BrowserRouter, Routes, Route, useNavigate, useParams, Navigate } from "react-router-dom";

function AppRoutes() {
	const navigate = useNavigate();

	const handleJoin = (id: string) => {
		navigate(`/${id}`);
	};

	const handleExit = () => {
		navigate("/");
	};

	return (
		<Routes>
			<Route path="*" element={<Navigate to="/" replace />} />
			<Route path="/" element={<Landing onJoin={handleJoin} />} />
			<Route path="/:activityId" element={<DashboardWrapper onExit={handleExit} />} />
		</Routes>
	);
}

function DashboardWrapper({ onExit }: { onExit: () => void }) {
	const { activityId } = useParams();
	return <Dashboard activityId={activityId || ""} onExit={onExit} />;
}

export default function App() {
	return (
		<BrowserRouter>
			<AppRoutes />
		</BrowserRouter>
	);
}
