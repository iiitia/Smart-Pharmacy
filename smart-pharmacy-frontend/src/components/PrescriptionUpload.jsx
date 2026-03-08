import { useState } from "react";
import api from "../api/axios";

const PrescriptionUpload = () => {
  const [file, setFile] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) return alert("Please select a file");

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      const res = await api.post("/upload-prescription", formData);
      setResults(res.data.medicines || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 p-5 rounded-xl border space-y-4">

      <h3 className="text-lg font-semibold">
        Upload Prescription
      </h3>

      <div className="flex items-center gap-4">
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          className="border p-2 rounded"
        />

        <button
          onClick={handleUpload}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          {loading ? "Processing..." : "Extract Medicines"}
        </button>
      </div>

      {results.length > 0 && (
        <div className="space-y-2">
          {results.map((med, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg ${
                med.available
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {med.name} — Stock: {med.stock}
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default PrescriptionUpload;