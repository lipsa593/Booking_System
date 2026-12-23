import express from "express";
import cors from "cors";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import bookingRoutes from "./modules/Booking/booking.routers.js";
import brandRoutes from "./modules/Brand/brand.routes.js";
import reviewRoutes from "./modules/Review/review.routes.js";
import serviceRoutes from "./modules/Service/service.routers.js";
import teamRoutes from "./modules/Team/team.routes.js";
import timeOffRoutes from "./modules/TimeOff/timeOff.routes.js";
import userRoutes from "./modules/User/user.routes.js";
import workingScheduleRoutes from "./modules/WorkingSchedule/workingSchedule.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend server is running!");
});

app.use("/api/brands", brandRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/users", userRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/time-off", timeOffRoutes);
app.use("/api/working-schedules", workingScheduleRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});