import type { Participant } from "@/_mock/types";

interface AvatarProps {
	participant?: Participant;
	fallbackName?: string;
	className?: string;
	size?: "sm" | "md" | "lg";
}

export default function Avatar({ participant, fallbackName, className = "", size = "md" }: AvatarProps) {
	let initials = "?";

	if (participant) {
		if (participant.firstName && participant.lastName) {
			initials = `${participant.firstName[0]}${participant.lastName[0]}`.toUpperCase();
		} else {
			initials = participant.nickname[0].toUpperCase();
		}
	} else if (fallbackName) {
		initials = fallbackName[0].toUpperCase();
	}

	const sizeClasses = {
		sm: "w-6 h-6 text-xs",
		md: "w-8 h-8 text-xs",
		lg: "w-10 h-10 text-sm",
	};

	return (
		<div
			className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center text-onPrimary font-bold shadow-sm ${className}`}
		>
			{initials}
		</div>
	);
}
