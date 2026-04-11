import Tesseract from "tesseract.js";
import prisma from "../prisma.js";
import axios from "axios";
import Fuse from "fuse.js";

// ---------------- GOOGLE DISTANCE FUNCTION ----------------
const getGoogleDistance = async (originLat, originLng, destinations) => {
  const apiKey = process.env.GOOGLE_API_KEY;

  if (!apiKey) {
    console.warn("⚠ Google API key missing");
    return [];
  }

  try {
    const destinationString = destinations
      .map(d => `${d.latitude},${d.longitude}`)
      .join("|");

    if (!destinationString) return [];

    const response = await axios.get(
      "https://maps.googleapis.com/maps/api/distancematrix/json",
      {
        params: {
          origins: `${originLat},${originLng}`,
          destinations: destinationString,
          key: apiKey,
        },
        timeout: 5000, // prevent hanging
      }
    );

    return response.data.rows?.[0]?.elements || [];
  } catch (error) {
    console.error("Google Distance API Error:", error.message);
    return [];
  }
};

// ---------------- MAIN CONTROLLER ----------------
export const uploadPrescription = async (req, res) => {
  try {
    const file = req.file;
    const { lat, lng } = req.body;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // ---------------- OCR ----------------
    console.time("OCR");
    const result = await Tesseract.recognize(file.buffer, "eng");
    console.timeEnd("OCR");

    const text = result.data.text || "";

    // ---------------- DISEASE PREDICTION ----------------
    let predictedDisease = null;
    let precautions = [];

    try {
      console.time("ML");
      const mlResponse = await axios.post(
        "http://localhost:8000/predict",
        { text },
        { timeout: 5000 }
      );
      console.timeEnd("ML");

      predictedDisease = mlResponse.data.predicted_disease || null;
      precautions = mlResponse.data.precautions || [];
    } catch (err) {
      console.warn("⚠ ML service unavailable");
    }

    // ---------------- FETCH INVENTORY ----------------
    const inventory = await prisma.inventory.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            address: true,
            latitude: true,
            longitude: true,
          },
        },
      },
    });

    // ---------------- FUZZY MATCHING ----------------
    const fuse = new Fuse(inventory, {
      keys: ["medicine"],
      threshold: 0.35,
      ignoreLocation: true,
      minMatchCharLength: 3,
    });

    const fuzzyResults = fuse.search(text);

    let matches = fuzzyResults.map(result => result.item);

    // Remove duplicates (important)
    const uniqueMap = new Map();
    matches.forEach(m => uniqueMap.set(m.id, m));
    matches = Array.from(uniqueMap.values());

    // ---------------- GOOGLE DISTANCE (FIXED SAFE VERSION) ----------------
    if (lat && lng && matches.length > 0) {

      const validMatches = matches.filter(
        m => m.user?.latitude && m.user?.longitude
      );

      if (validMatches.length > 0) {

        const destinations = validMatches.map(m => ({
          latitude: m.user.latitude,
          longitude: m.user.longitude,
        }));

        console.time("Google Distance");
        const distances = await getGoogleDistance(lat, lng, destinations);
        console.timeEnd("Google Distance");

        validMatches.forEach((med, index) => {
          const element = distances[index];

          if (element && element.status === "OK") {
            med.distance = element.distance.text;
            med.duration = element.duration.text;
          }
        });
      }
    }

    // ---------------- ALTERNATIVE MEDICINES ----------------
    const matchesWithAlternatives = matches.map(med => {
      const alternatives = inventory.filter(
        item =>
          item.category === med.category &&
          item.id !== med.id
      );

      return {
        ...med,
        alternatives: alternatives.slice(0, 3)
      };
    });

    // ---------------- FINAL RESPONSE ----------------
    return res.json({
      extractedText: text,
      predictedDisease,
      precautions,
      medicines: matchesWithAlternatives
    });

  } catch (error) {
    console.error("Prescription Error:", error);
    return res.status(500).json({
      message: "Prescription processing failed"
    });
  }
};