import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";

const Login = () => {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER",
    phone: "",
    address: "",
    latitude: "",
    longitude: ""
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // 🔥 Detect Location using browser GPS
  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((prev) => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }));
        alert("✅ Location detected successfully!");
      },
      () => {
        alert("❌ Location permission denied");
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (isRegister) {

        // 🔥 Extra validation for pharmacy
        if (form.role === "PHARMACY") {
          if (!form.phone || !form.address) {
            setError("Phone and Address are required for pharmacy");
            return;
          }

          if (!form.latitude || !form.longitude) {
            setError("Please detect or enter location coordinates");
            return;
          }
        }

        await api.post("/auth/register", form);

        alert("Registration successful! Please login.");
        setIsRegister(false);
      } else {
        const res = await api.post("/auth/login", form);
        const token = res.data.token;

        localStorage.setItem("token", token);

        const decoded = jwtDecode(token);

        if (decoded.role === "USER") {
          navigate("/user");
        } else {
          navigate("/dashboard");
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md space-y-6">

        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800">
            Smart Pharmacy
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {isRegister ? "Create a new account" : "Login to continue"}
          </p>
        </div>

        {error && (
          <p className="text-red-500 text-sm text-center">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Name */}
          {isRegister && (
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full p-3 rounded-lg border focus:ring-2 focus:ring-blue-500"
            />
          )}

          {/* Role */}
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="w-full p-3 rounded-lg border focus:ring-2 focus:ring-blue-500"
          >
            <option value="USER">User</option>
            <option value="PHARMACY">Pharmacy</option>
          </select>

          {/* 🔥 Pharmacy Fields */}
          {isRegister && form.role === "PHARMACY" && (
            <>
              <input
                type="text"
                name="phone"
                placeholder="Pharmacy Phone"
                value={form.phone}
                onChange={handleChange}
                required
                className="w-full p-3 rounded-lg border focus:ring-2 focus:ring-blue-500"
              />

              <input
                type="text"
                name="address"
                placeholder="Pharmacy Address"
                value={form.address}
                onChange={handleChange}
                required
                className="w-full p-3 rounded-lg border focus:ring-2 focus:ring-blue-500"
              />

              {/* Detect Location */}
              <button
                type="button"
                onClick={detectLocation}
                className="w-full bg-gray-200 text-gray-700 p-2 rounded-lg hover:bg-gray-300"
              >
                📍 Detect My Location
              </button>

              {/* Optional Manual Lat/Lng */}
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  name="latitude"
                  placeholder="Latitude"
                  value={form.latitude}
                  onChange={handleChange}
                  className="p-2 border rounded-lg text-sm"
                />
                <input
                  type="text"
                  name="longitude"
                  placeholder="Longitude"
                  value={form.longitude}
                  onChange={handleChange}
                  className="p-2 border rounded-lg text-sm"
                />
              </div>
            </>
          )}

          {/* Email */}
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full p-3 rounded-lg border focus:ring-2 focus:ring-blue-500"
          />

          {/* Password */}
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            className="w-full p-3 rounded-lg border focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg transition font-medium"
          >
            {isRegister ? "Create Account" : "Login"}
          </button>

        </form>

        {/* Toggle */}
        <p className="text-sm text-center text-gray-600">
          {isRegister ? "Already have an account?" : "Don’t have an account?"}
          <span
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
            className="text-blue-600 cursor-pointer font-medium hover:underline ml-1"
          >
            {isRegister ? "Login here" : "Register here"}
          </span>
        </p>

      </div>
    </div>
  );
};

export default Login;