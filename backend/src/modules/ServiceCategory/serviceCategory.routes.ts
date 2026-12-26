import { Router } from "express";

const router = Router();

// Default menu categories supplied by the backend.
const serviceCategories = [
  "Hair Services",
  "Skin & Facial Services",
  "Threading & Waxing",
  "Manicure & Pedicure",
  "Makeup Services",
  "Body & Spa Services",
  "Bridal Packages",
];

router.get("/", (_request, response) => {
  response.status(200).json({ categories: serviceCategories });
});

export default router;
