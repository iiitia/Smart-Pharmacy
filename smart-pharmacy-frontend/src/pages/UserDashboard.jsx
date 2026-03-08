import { useState } from "react";
import api from "../api/axios";
import {
  Upload,
  Pill,
  Phone,
  MapPin,
  Clock,
  AlertCircle
} from "lucide-react";

const UserDashboard = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [ocrResult, setOcrResult] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [reminderTimes, setReminderTimes] = useState({});

  // ---------------- UPLOAD PRESCRIPTION ----------------
  const handleUpload = async () => {
    if (!selectedFile) {
      alert("Please select a prescription");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      if (navigator.geolocation) {
        await new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              formData.append("lat", position.coords.latitude);
              formData.append("lng", position.coords.longitude);
              resolve();
            },
            () => resolve()
          );
        });
      }

      const res = await api.post("/upload-prescription", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setOcrResult(res.data);
      setReminderTimes({});
    } catch (error) {
      console.error(error);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // ---------------- SET REMINDER ----------------
  const setReminder = async (med) => {
    const time = reminderTimes[med.id];

    if (!time) {
      alert("Please select time first");
      return;
    }

    try {
      await api.post("/reminders", {
        medicine: med.medicine,
        time
      });

      alert(`✅ Reminder set for ${med.medicine} at ${time}`);
    } catch (error) {
      console.error(error);
      alert("Failed to set reminder");
    }
  };

  const medicines = ocrResult?.medicines || [];

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto space-y-8">

        <h1 className="text-3xl font-bold text-gray-800">
          Upload Prescription
        </h1>

        <div className="bg-white p-6 rounded-2xl shadow border space-y-6">

          {/* Upload Section */}
          <div className="flex items-center gap-4">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setSelectedFile(e.target.files[0])}
              className="border p-2 rounded-lg"
            />

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition disabled:opacity-50"
            >
              <Upload size={16} />
              {uploading ? "Processing..." : "Upload"}
            </button>
          </div>

          {/* OCR Result */}
          {ocrResult && (
            <div className="space-y-8">

              {/* Extracted Text */}
              <div>
                <h2 className="font-semibold text-lg">
                  Extracted Text
                </h2>
                <p className="bg-gray-100 p-4 rounded-lg text-sm whitespace-pre-wrap">
                  {ocrResult.extractedText || "No text extracted"}
                </p>
              </div>

              {/* Predicted Disease */}
              {ocrResult.predictedDisease && (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                  <h3 className="font-semibold text-lg flex items-center gap-2 text-yellow-700">
                    <AlertCircle size={18} />
                    Predicted Disease
                  </h3>
                  <p className="text-gray-700 mt-1">
                    {ocrResult.predictedDisease}
                  </p>
                </div>
              )}

              {/* Precautions */}
              {ocrResult.precautions?.length > 0 && (
                <div className="bg-blue-50 border p-4 rounded-lg">
                  <h3 className="font-semibold text-lg text-blue-700">
                    Recommended Precautions
                  </h3>
                  <ul className="list-disc ml-5 mt-2 text-gray-700">
                    {ocrResult.precautions.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Medicines */}
              <div>
                <h2 className="font-semibold text-lg">
                  Available Medicines
                </h2>

                {medicines.length === 0 ? (
                  <p className="text-red-500">
                    No medicines found in our inventory
                  </p>
                ) : (
                  <div className="space-y-4 mt-4">

                    {medicines.map((med) => {
                      const stock = med.stock ?? 0;
                      const pharmacyName = med.user?.name || "Unknown Pharmacy";
                      const address = med.user?.address || "Address not available";
                      const phone = med.user?.phone;

                      return (
                        <div
                          key={med.id}
                          className="bg-gray-50 border rounded-xl p-5 shadow-sm"
                        >
                          <div className="flex justify-between items-start">

                            {/* LEFT */}
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Pill size={18} />
                                <h3 className="text-lg font-semibold text-gray-800">
                                  {med.medicine}
                                </h3>
                              </div>

                              <p className="text-sm text-gray-600">
                                Pharmacy: {pharmacyName}
                              </p>

                              <p className="text-sm text-gray-600 flex items-center gap-1">
                                <MapPin size={14} />
                                {address}
                              </p>

  {med.distance && (
  <p className="text-sm text-gray-500">
    {med.distance} • {med.duration}
  </p>
)}

   
 
  

                              {/* Alternatives */}
                              {med.alternatives?.length > 0 && (
                                <div className="mt-2 text-sm text-gray-600">
                                  <p className="font-medium">
                                    Alternative Options:
                                  </p>
                                  <ul className="list-disc ml-5">
                                    {med.alternatives.map((alt) => (
                                      <li key={alt.id}>
                                        {alt.medicine} (₹{alt.price})
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>

                            {/* RIGHT */}
                            <div className="text-right space-y-2">

                              <span
                                className={`px-3 py-1 text-xs rounded-full ${
                                  stock > 0
                                    ? "bg-green-100 text-green-600"
                                    : "bg-red-100 text-red-600"
                                }`}
                              >
                                {stock > 0
                                  ? `In Stock (${stock})`
                                  : "Out of Stock"}
                              </span>

                              <p className="font-semibold text-gray-800">
                                ₹{med.price ?? "N/A"}
                              </p>

                              {phone && (
                                <a
                                  href={`tel:${phone}`}
                                  className="inline-flex items-center gap-1 bg-blue-600 text-white px-3 py-1 rounded-lg text-sm"
                                >
                                  <Phone size={14} />
                                  Call
                                </a>
                              )}

                              {/* Reminder */}
                              <div className="flex items-center gap-2 mt-3">
                                <input
                                  type="time"
                                  value={reminderTimes[med.id] || ""}
                                  onChange={(e) =>
                                    setReminderTimes({
                                      ...reminderTimes,
                                      [med.id]: e.target.value
                                    })
                                  }
                                  className="border p-1 rounded text-sm"
                                />

                                <button
                                  onClick={() => setReminder(med)}
                                  className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1"
                                >
                                  <Clock size={14} />
                                  Set
                                </button>
                              </div>

                            </div>

                          </div>
                        </div>
                      );
                    })}

                  </div>
                )}
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default UserDashboard;