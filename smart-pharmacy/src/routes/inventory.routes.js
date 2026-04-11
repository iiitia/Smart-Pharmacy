import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import roleMiddleware from "../middleware/role.middleware.js";
import inventoryController from "../controllers/inventory.controller.js";

const router = express.Router();

// 🔐 Add medicine
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["PHARMACY", "ADMIN"]),
  inventoryController.addMedicine
);

// 🔐 Update medicine
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(["PHARMACY", "ADMIN"]),
  inventoryController.updateMedicine
);

// 🔐 Delete medicine
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(["PHARMACY", "ADMIN"]),
  inventoryController.deleteMedicine
);

// 🔐 Low stock (only pharmacy/admin)
router.get(
  "/low-stock",
  authMiddleware,
  roleMiddleware(["PHARMACY", "ADMIN"]),
  inventoryController.getLowStock
);

// 🔐 IMPORTANT: Personalized inventory
router.get(
  "/",
  authMiddleware,   // 🔥 Require login
  inventoryController.getAllMedicines
);

export default router;