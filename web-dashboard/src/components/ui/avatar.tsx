import type { Member } from "@shared/api/types/members";

interface AvatarProps {
	member?: Member;
	fallbackName?: string;
	className?: string;
	size?: "sm" | "md" | "lg";
}

export default function Avatar({ member, fallbackName, className = "", size = "md" }: AvatarProps) {
	let initials = "?";

	if (member) {
		if (member.first_name && member.last_name) {
			initials = `${member.first_name[0]}${member.last_name[0]}`.toUpperCase();
		} else {
			initials = member.nickname[0].toUpperCase();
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
			className={`${sizeClasses[size]} rounded-full bg-linear-to-br from-primary to-emerald-600 flex items-center justify-center text-onPrimary font-bold shadow-sm ${className}`}
		>
			{initials}
		</div>
	);
}
