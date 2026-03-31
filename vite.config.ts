import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(({ mode }) => ({
  root: path.resolve(__dirname, "client"),
  publicDir: path.resolve(__dirname, "public"), // Change this line
  optimizeDeps: {
    force: false, // Tự động quản lý cache, chỉ force khi cần thiết
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@radix-ui/react-dialog',
      '@radix-ui/react-select',
      '@radix-ui/react-toast',
    ],
  },
  server: {
    host: "::",
    port: 8080,
    fs: {
      // ✅ CHO PHÉP truy cập các thư mục cần thiết
      allow: [
        path.resolve(__dirname, "client"),
        path.resolve(__dirname, "shared"),
        path.resolve(__dirname, "node_modules"),
        path.resolve(__dirname, "public"), // Add this line
      ],
      // ✅ CHỈ CHẶN các file nhạy cảm
      deny: [".env", ".env.*", "*.{crt,pem}"],
    },
  },
  build: {
    outDir: path.resolve(__dirname, "dist/spa"),
    emptyOutDir: true,
  },
  plugins: [react(), expressPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client"),
      "@shared": path.resolve(__dirname, "./shared"),
    },
  },
}));

function expressPlugin(): Plugin {
  return {
    name: "express-plugin",
    apply: "serve",
    configureServer: async (server) => {
      const { createServer } = await import("./server");
      const app = createServer();
      server.middlewares.use(app);
    },
  };
}