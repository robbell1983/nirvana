import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Percorsi relativi: compatibile anche con GitHub Pages in una sottocartella.
  base: "./"
});