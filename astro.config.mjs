// @ts-check
import { defineConfig } from "astro/config";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  output: "static",
  image: {
    remotePatterns: [{ protocol: "https", hostname: "cms.westie.design", pathname: "/assets/*" }],
  },
  vite: {
    plugins: [tailwind()],
  },
});
