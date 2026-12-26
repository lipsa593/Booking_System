import { defineConfig, env } from "prisma/config"; // Simple configuration line
import "dotenv/config"; // Simple configuration line
// Blank line
export default defineConfig({ // Simple configuration line
  schema: "prisma/schema.prisma", // Simple configuration line
  migrations: { // Simple configuration line
    path: "prisma/migrations", // Simple configuration line
  }, // Simple configuration line
  datasource: { // Simple configuration line
    url: env("DATABASE_URL"), // Simple configuration line
  }, // Simple configuration line
}); // Simple configuration line
