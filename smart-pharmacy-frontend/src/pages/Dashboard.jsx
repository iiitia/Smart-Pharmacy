import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import {
  LayoutDashboard,
  Pill,
  AlertTriangle,
  IndianRupee,
  LogOut,
  Search,
  Upload
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [activeSection, setActiveSection] = useState("dashboard");

  const [form, setForm] = useState({
    medicine: "",
    category: "",
    stock: "",
    price: ""
  });

  // Prescription states
  const [selectedFile, setSelectedFile] = useState(null);
  const [ocrResult, setOcrResult] = useState(null);
  const [uploading, setUploading] = useState(false);

  // ------------------ FETCH INVENTORY ------------------
  const fetchInventory = async () => {
    try {
      const res = await api.get("/inventory");
      setMedicines(res.data.data || res.data);
      setFiltered(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  useEffect(() => {
    const filteredData = medicines.filter((med) =>
      med.medicine.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(filteredData);
  }, [search, medicines]);

  // ------------------ AUTH ------------------
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  // ------------------ FORM ------------------
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/inventory/${editingId}`, form);
      } else {
        await api.post("/inventory", form);
      }

      setForm({ medicine: "", category: "", stock: "", price: "" });
      setEditingId(null);
      fetchInventory();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (med) => {
    setForm(med);
    setEditingId(med.id);
    document
      .getElementById("inventory-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this medicine?")) return;
    await api.delete(`/inventory/${id}`);
    fetchInventory();
  };

  // ------------------ OCR UPLOAD ------------------
  const handlePrescriptionUpload = async () => {
    if (!selectedFile) {
      alert("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      setUploading(true);

      const res = await api.post(
        "/upload-prescription",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setOcrResult(res.data);

    } catch (error) {
      console.error(error);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // ------------------ STATS ------------------
  const lowStockCount = medicines.filter((m) => m.stock <= 10).length;
  const totalValue = medicines.reduce(
    (acc, m) => acc + m.price * m.stock,
    0
  );

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r hidden md:flex flex-col">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-blue-600">
            PharmaAdmin
          </h2>
        </div>

        <nav className="flex-1 p-4 space-y-3">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-3 p-2 rounded-lg bg-blue-50 text-blue-600 font-medium"
          >
            <LayoutDashboard size={18} />
            Dashboard
          </button>

          <button
            onClick={() =>
              document
                .getElementById("inventory-section")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="flex items-center gap-3 p-2 rounded-lg text-gray-600 hover:bg-gray-100"
          >
            <Pill size={18} />
            Inventory
          </button>
        </nav>

        <div className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-600 text-sm"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 space-y-10">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Dashboard Overview
          </h1>
          <p className="text-gray-500 mt-1">
            Track pharmacy performance & stock health
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6">
          <StatCard title="Total Medicines" value={medicines.length} icon={<Pill />} />
          <StatCard title="Low Stock" value={lowStockCount} icon={<AlertTriangle />} />
          <StatCard title="Inventory Value" value={`₹${totalValue.toLocaleString()}`} icon={<IndianRupee />} />
        </div>

        {/* Inventory Section */}
        <div id="inventory-section" className="bg-white rounded-2xl border shadow-sm p-6 space-y-6">

          <h2 className="font-semibold text-lg">
            {editingId ? "Update Medicine" : "Add Medicine"}
          </h2>

          <form onSubmit={handleSubmit} className="grid md:grid-cols-4 gap-4">
            <input name="medicine" placeholder="Medicine" value={form.medicine} onChange={handleChange} required className="border p-2 rounded-lg" />
            <input name="category" placeholder="Category" value={form.category} onChange={handleChange} required className="border p-2 rounded-lg" />
            <input name="stock" type="number" placeholder="Stock" value={form.stock} onChange={handleChange} required className="border p-2 rounded-lg" />
            <input name="price" type="number" placeholder="Price" value={form.price} onChange={handleChange} required className="border p-2 rounded-lg" />

            <button type="submit" className="col-span-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
              {editingId ? "Update Medicine" : "Add Medicine"}
            </button>
          </form>

          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 border rounded-lg w-full"
            />
          </div>

          {/* Table */}
          {loading ? (
            <p>Loading...</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr>
                  <th className="py-3 text-left">Medicine</th>
                  <th className="py-3 text-left">Category</th>
                  <th className="py-3 text-left">Stock</th>
                  <th className="py-3 text-left">Price</th>
                  <th className="py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((med) => (
                  <tr key={med.id} className="border-b hover:bg-gray-50">
                    <td className="py-3">{med.medicine}</td>
                    <td className="py-3">{med.category}</td>
                    <td className={`py-3 ${med.stock <= 10 ? "text-red-600" : "text-green-600"}`}>
                      {med.stock}
                    </td>
                    <td className="py-3">₹{med.price}</td>
                    <td className="py-3 space-x-2">
                      <button onClick={() => handleEdit(med)} className="text-blue-600">Edit</button>
                      <button onClick={() => handleDelete(med.id)} className="text-red-600">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Prescription Upload */}
        <div className="bg-white rounded-2xl border shadow-sm p-6 space-y-6">
          <h2 className="text-lg font-semibold">Upload Prescription</h2>

          <div className="flex items-center gap-4">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setSelectedFile(e.target.files[0])}
              className="border p-2 rounded-lg"
            />

            <button
              onClick={handlePrescriptionUpload}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
            >
              <Upload size={16} />
              {uploading ? "Processing..." : "Upload"}
            </button>
          </div>

          {ocrResult && (
            <div className="space-y-4">
              <div>
                <h3 className="font-medium">Extracted Text:</h3>
                <p className="bg-gray-100 p-3 rounded-lg text-sm whitespace-pre-wrap">
                  {ocrResult.extractedText}
                </p>
              </div>

              <div>
                <h3 className="font-medium">Matched Medicines:</h3>

                {ocrResult.medicines?.length === 0 ? (
                  <p className="text-red-500">No medicines found</p>
                ) : (
                  <div className="space-y-2">
                    {ocrResult.medicines?.map((med, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center bg-gray-50 p-3 rounded-lg"
                      >
                        <span>{med.name}</span>

                        <span
                          className={`px-3 py-1 text-xs rounded-full ${
                            med.available
                              ? "bg-green-100 text-green-600"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {med.available ? "Available" : "Out of Stock"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

const StatCard = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border">
    <div className="flex justify-between items-center">
      <p className="text-sm text-gray-500">{title}</p>
      {icon}
    </div>
    <p className="text-3xl font-bold mt-3">{value}</p>
  </div>
);

export default Dashboard;

