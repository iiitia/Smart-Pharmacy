import prisma from "../prisma.js";

// ➜ Add Medicine (PHARMACY only, auto pharmacyId)
const addMedicine = async (req, res) => {
  try {
    const { medicine, stock, price, category } = req.body;

    const newMedicine = await prisma.inventory.create({
      data: {
        medicine,
        stock: parseInt(stock),
        price: parseFloat(price),
        category,
        userId: req.user.userId
      }
    });

    res.status(201).json(newMedicine);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding medicine" });
  }
};

// ➜ Update Medicine
const updateMedicine = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock, price } = req.body;

    const updated = await prisma.inventory.update({
      where: { id: Number(id) },
      data: {
        stock: parseInt(stock),
        price: parseFloat(price)
      }
    });

    res.json(updated);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating medicine" });
  }
};

// ➜ Delete Medicine
const deleteMedicine = async (req, res) => {
  try {
    const { id } = req.params;

    const medicine = await prisma.inventory.findUnique({
      where: { id: Number(id) }
    });

    if (!medicine) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    if (
      req.user.role !== "ADMIN" &&
      medicine.userId !== req.user.userId
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    await prisma.inventory.delete({
      where: { id: Number(id) }
    });

    res.json({ message: "Medicine deleted" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting medicine" });
  }
};

// 🔔 Low Stock Alert
const getLowStock = async (req, res) => {
  try {
    const threshold = Number(req.query.threshold) || 10;

    const lowStockItems = await prisma.inventory.findMany({
      where: {
        stock: {
          lte: threshold
        }
      },
      include: {
        user: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.json({
      threshold,
      count: lowStockItems.length,
      data: lowStockItems
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching low stock items" });
  }
};

// ➜ View All Medicines
// ➜ View All Medicines (Role Based)
const getAllMedicines = async (req, res) => {
  try {
    const {
      search,
      minPrice,
      maxPrice,
      inStock,
      category,
      page = 1,
      limit = 10,
      sortBy,
      order = "asc",
      lat,
      lng,
      radius
    } = req.query;

    const filters = {};

    // 🔐 VERY IMPORTANT PART
    // If logged in as PHARMACY → show only their inventory
    if (req.user && req.user.role === "PHARMACY") {
      filters.userId = req.user.userId;
    }

    // If ADMIN → show all
    // If public user → show all

    if (search) {
      filters.medicine = {
        contains: search,
        mode: "insensitive"
      };
    }

    if (category) {
      filters.category = category;
    }

    if (minPrice || maxPrice) {
      filters.price = {};
      if (minPrice) filters.price.gte = Number(minPrice);
      if (maxPrice) filters.price.lte = Number(maxPrice);
    }

    if (inStock === "true") {
      filters.stock = { gt: 0 };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const medicines = await prisma.inventory.findMany({
      where: filters,
      skip,
      take: Number(limit),
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            address: true,
            latitude: true,
            longitude: true
          }
        }
      }
    });

    const total = await prisma.inventory.count({ where: filters });

    res.json({
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      data: medicines
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching medicines" });
  }
};

export default {
  addMedicine,
  updateMedicine,
  deleteMedicine,
  getLowStock,
  getAllMedicines
};