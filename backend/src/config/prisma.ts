import "dotenv/config"; // Load an imported value or module
import { PrismaPg } from "@prisma/adapter-pg"; // Load an imported value or module
import { PrismaClient } from "../generated/prisma/client.js"; // Load an imported value or module
// Blank line
const adapter = new PrismaPg({ // Store a value in a local variable
  connectionString: process.env.DATABASE_URL!, // Continue the simple backend code
}); // Continue the simple backend code
// Blank line
const prisma = new PrismaClient({ // Store a value in a local variable
  adapter, // Continue the simple backend code
}); // Continue the simple backend code
// Blank line
export default prisma;   // Make this value available to other files
