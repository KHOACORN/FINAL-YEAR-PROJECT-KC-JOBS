import express, { type Express } from "express";

export function createServer(): Express {
  const app = express();

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API Routes - Thêm các API endpoints của bạn ở đây
  app.get("/api/jobs", (req, res) => {
    res.json([
      { id: 1, title: "Frontend Developer", company: "Tech Corp" },
      { id: 2, title: "Backend Engineer", company: "Data Inc" },
    ]);
  });

  // Error handling middleware
  app.use((err: any, req: any, res: any, next: any) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong!" });
  });

  return app;
}

// Standalone server (for production)
if (require.main === module) {
  const app = createServer();
  const PORT = process.env.PORT || 3000;
  
  app.listen(PORT, () => {
    console.log(`Express server running on port ${PORT}`);
  });
}