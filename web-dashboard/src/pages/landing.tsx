import React, { useState } from "react";
import { ChevronRight } from "lucide-react";
import ThemeSwitcher from "@/components/ui/theme-switcher";

interface LandingProps {
	onJoin: (id: string) => void;
}

export default function Landing({ onJoin }: LandingProps) {
	const [inputValue, setInputValue] = useState("");
	const [error, setError] = useState("");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		setError("");

		let idToUse = inputValue.trim();
		if (!idToUse) {
			setError("Proszę podać ID aktywności lub link.");
			return;
		}

		if (idToUse.includes("/")) {
			const parts = idToUse.split("/");
			idToUse = parts[parts.length - 1];
		}

		onJoin(idToUse);
	};

	return (
		<div className="min-h-screen flex flex-col items-center justify-center p-6 relative">
			<div className="absolute top-4 right-4">
				<ThemeSwitcher />
			</div>

			<div className="w-full max-w-md space-y-8">
				<div className="text-center space-y-2">
					<div className="mx-auto mb-4">
						<img src="/playstore_notext.png" alt="Trip2Share" className="w-64 mx-auto" />
					</div>
					<h1 className="text-6xl font-bold tracking-tight text-primary">Trip2Share</h1>
				</div>{" "}
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2 text-center">
						<label htmlFor="activity-id" className="text-sm font-medium text-textSecondary">
							Link lub ID aktywności
						</label>
						<div className="relative">
							<input
								id="activity-id"
								type="text"
								value={inputValue}
								onChange={(e) => setInputValue(e.target.value)}
								placeholder="Wprowadź link lub ID tutaj..."
								className="w-full px-4 py-3 rounded-xl border border-border bg-background text-text text-center placeholder:text-placeholder focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
							/>
						</div>
						{error && <p className="text-sm text-error">{error}</p>}
					</div>

					<button
						type="submit"
						className="w-full py-3 px-4 cursor-pointer bg-primary hover:opacity-90 text-onPrimary font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
					>
						Zobacz aktywność
						<ChevronRight className="w-5 h-5" />
					</button>
				</form>
			</div>
		</div>
	);
}
