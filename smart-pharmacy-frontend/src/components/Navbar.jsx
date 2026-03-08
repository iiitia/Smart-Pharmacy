import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

const Navbar = () => {
  const { dark, setDark } = useContext(ThemeContext);

  return (
    <div className="flex justify-between items-center p-4 shadow-md bg-white dark:bg-gray-900 dark:text-white">
      <h1 className="text-xl font-bold">Smart Pharmacy</h1>

      <button
        onClick={() => setDark(!dark)}
        className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700"
      >
        {dark ? "🌙 Dark" : "☀️ Light"}
      </button>
    </div>
  );
};

export default Navbar;