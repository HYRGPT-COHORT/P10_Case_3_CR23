import { useNavigate } from "react-router-dom";

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      
      {/* Navbar */}
      <div className="flex justify-between items-center px-6 py-4 bg-gray-800 shadow-lg">
        <h1 className="text-xl font-bold text-cyan-400">
          Issue Tracker
        </h1>

        <div className="space-x-4">
          <button
            onClick={() => navigate("/login")}
            className="px-4 py-2 text-cyan-400 font-medium hover:text-cyan-300 transition"
          >
            Login
          </button>

          <button
            onClick={() => navigate("/signup")}
            className="px-4 py-2 bg-cyan-600 text-white rounded hover:bg-cyan-700 transition"
          >
            Signup
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="flex flex-1 items-center justify-center text-center px-4">
        <div>
          <h2 className="text-5xl font-bold text-white mb-4">
            Manage Your Issues Efficiently
          </h2>

          <p className="text-gray-400 mb-6 text-lg">
            A simple and powerful issue tracking system like Jira
          </p>

          <button
            onClick={() => navigate("/login")}
            className="px-6 py-3 bg-cyan-600 text-white rounded-lg text-lg hover:bg-cyan-700 transition shadow-lg"
          >
            Get Started
          </button>
        </div>
      </div>

    </div>
  );
}

export default Landing;