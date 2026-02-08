import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "path";

export default defineConfig({
	plugins: [react(), tailwindcss(), tsconfigPaths()],
	base: "/",
	server: {
		fs: {
			allow: [path.resolve(__dirname, "../react-shared"), path.resolve(__dirname)],
		},
	},
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
			"@shared": path.resolve(__dirname, "../react-shared"),
		},
	},
});
