import express from "express";
import multer from "multer";
import { uploadPrescription } from "../controllers/prescription.controller.js";

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post(
  "/upload-prescription",
  upload.single("file"),
  uploadPrescription
);

export default router;