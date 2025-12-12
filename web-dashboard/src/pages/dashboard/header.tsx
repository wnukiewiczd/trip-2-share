import ThemeSwitcher from "@/components/ui/theme-switcher";

interface HeaderProps {
	onExit: () => void;
}

export default function Header({ onExit }: HeaderProps) {
	return (
		<header className="h-16 border-b border-border bg-background/95 backdrop-blur-md md:py-10 px-4 md:px-6 flex items-center justify-between shrink-0 z-30 sticky top-0 lg:relative">
			<div onClick={onExit} className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
				<img src="/playstore_notext.png" alt="Trip2Share" className="w-12 h-12" />
				<span className="font-bold text-lg text-text hidden sm:block">Trip2Share</span>
			</div>{" "}
			<button
				onClick={(e) => e.preventDefault()}
				className="flex flex-col items-center md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 cursor-pointer hover:opacity-70 transition-opacity"
			>
				<span className="text-xs text-textSecondary">Edycja danych dostępna w</span>
				<span className="text-primary lg:text-lg uppercase font-extrabold tracking-wide">aplikacji mobilnej</span>
			</button>
			<ThemeSwitcher />
		</header>
	);
}
