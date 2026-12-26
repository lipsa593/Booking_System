import express from "express"; // Load an imported value or module
import cors from "cors"; // Load an imported value or module
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js"; // Load an imported value or module
import bookingRoutes from "./modules/Booking/booking.routers.js"; // Load an imported value or module
import brandRoutes from "./modules/Brand/brand.routes.js"; // Load an imported value or module
import reviewRoutes from "./modules/Review/review.routes.js"; // Load an imported value or module
import serviceRoutes from "./modules/Service/service.routers.js"; // Load an imported value or module
import teamRoutes from "./modules/Team/team.routes.js"; // Load an imported value or module
import timeOffRoutes from "./modules/TimeOff/timeOff.routes.js"; // Load an imported value or module
import userRoutes from "./modules/User/user.routes.js"; // Load an imported value or module
import workingScheduleRoutes from "./modules/WorkingSchedule/workingSchedule.routes.js"; // Load an imported value or module
import authRoutes from "./modules/Auth/auth.routes.js";
import serviceCategoryRoutes from "./modules/ServiceCategory/serviceCategory.routes.js";
import { authenticate } from "./middleware/auth.middleware.js";
import { ensureDefaultAdmin } from "./modules/Auth/auth.service.js";
// Blank line
const app = express(); // Store a value in a local variable
// Blank line
app.use(cors()); // Configure or handle a server route
app.use(express.json()); // Configure or handle a server route
// Blank line
app.get("/", (req, res) => { // Configure or handle a server route
  res.send("Backend server is running!"); // Continue the simple backend code
}); // Continue the simple backend code
// Blank line
app.use("/api/auth", authRoutes);
app.use("/api/service-categories", authenticate, serviceCategoryRoutes);
app.use("/api", authenticate);
app.use("/api/brands", brandRoutes); // Configure or handle a server route
app.use("/api/services", serviceRoutes); // Configure or handle a server route
app.use("/api/teams", teamRoutes); // Configure or handle a server route
app.use("/api/bookings", bookingRoutes); // Configure or handle a server route
app.use("/api/users", userRoutes); // Configure or handle a server route
app.use("/api/reviews", reviewRoutes); // Configure or handle a server route
app.use("/api/time-off", timeOffRoutes); // Configure or handle a server route
app.use("/api/working-schedules", workingScheduleRoutes); // Configure or handle a server route
// Blank line
app.use(notFoundHandler); // Configure or handle a server route
app.use(errorHandler); // Configure or handle a server route
// Blank line
const PORT = Number(process.env.PORT) || 5000; // Store a value in a local variable
// Blank line
ensureDefaultAdmin()
  .then(() => {
    app.listen(PORT, () => { // Configure or handle a server route
      console.log(`Server running on port ${PORT}`); // Continue the simple backend code
    }); // Continue the simple backend code
  })
  .catch((error) => {
    console.error("Unable to create the default administrator", error);
  });
