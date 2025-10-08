import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/ui/card";

export default function AboutUsPage() {
	return (
		<Card className="max-w-xl mx-auto p-6">
			<CardHeader>
				<CardTitle className="text-3xl font-extrabold mb-2">About the trip-2-share project</CardTitle>
				<CardDescription className="text-lg text-gray-400 max-w-md mb-4">
					This application was created as part of a bachelor’s thesis during the 7th semester at Poznań University of Technology. The
					project is the result of the work of four talented developers.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col md:flex-row gap-6">
				<div className="flex-1">
					<h2 className="text-xl font-semibold mb-2">Creators:</h2>
					<ul className="list-disc list-inside space-y-1 text-base">
						<li>Sławomir Stefański</li>
						<li>Maciej Andrzejewski</li>
						<li>Sebastian Wróbel</li>
						<li>Dawid Wnukiewicz</li>
					</ul>

					<h2 className="text-xl font-semibold mt-6 mb-2">About the application:</h2>
					<p className="mb-4 text-base text-gray-300 leading-relaxed">
						Trip-2-share is a tool designed to coordinate and manage expenses within a group of friends as well as effectively handle
						planned group trips.
					</p>
					<p className="mb-4 text-base text-gray-300 leading-relaxed">
						The application is available in both web and mobile versions. Using the mobile app requires registration and user account
						creation, while the web version allows use without registration, simply by using a special link provided by the organizer.
						Additionally, users can log in to their own account in the web version.
					</p>
				</div>
				<div className="flex-1 flex justify-center items-start">
					<img
						src="/src/assets/images/characters/character_4.png"
						alt="trip-2-share logo"
						className="rounded-lg shadow-lg max-w-full max-h-64 object-contain"
					/>
				</div>
			</CardContent>
		</Card>
	);
}
