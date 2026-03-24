import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getIssueById, updateIssue } from "../../api/issueService";
import { useAuth } from "../../context/AuthContext";
import toast, { Toaster } from "react-hot-toast";

const PRIORITY_COLORS = {
  HIGH:   "bg-red-500/10 text-red-400 border-red-500/30",
  MEDIUM: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  LOW:    "bg-green-500/10 text-green-400 border-green-500/30",
};

const TYPE_COLORS = {
  BUG:         "bg-red-900/40 text-red-300",
  FEATURE:     "bg-blue-900/40 text-blue-300",
  TASK:        "bg-purple-900/40 text-purple-300",
  ENHANCEMENT: "bg-teal-900/40 text-teal-300",
};

function Field({ label, children }) {
  return (
    <div className="bg-[#0d1117] rounded-lg p-3 border border-gray-800">
      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{label}</p>
      <div className="text-sm text-white">{children}</div>
    </div>
  );
}

function AssigneeIssueDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const [issue, setIssue] = useState(null);
  const [status, setStatus] = useState("");
  const [originalStatus, setOriginalStatus] = useState("");
  const [isChanged, setIsChanged] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getIssueById(id)
      .then((res) => {
        setIssue(res.data);
        setStatus(res.data.status);
        setOriginalStatus(res.data.status);
      })
      .catch(() => setError("Failed to load issue."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = (e) => {
    const val = e.target.value;
    setStatus(val);
    setIsChanged(val !== originalStatus);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateIssue(issue.id, {
        status,
        lastUpdated: new Date().toISOString().split("T")[0],
      });
      setOriginalStatus(status);
      setIsChanged(false);
      toast.success("Status updated successfully");
      navigate(-1);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex bg-[#0d1117] text-white min-h-screen">
      <Toaster position="top-right" />

      {/* Sidebar */}
      <div className="w-64 h-screen sticky top-0 bg-[#161b22] border-r border-gray-800 flex flex-col justify-between p-5 shrink-0">
        <div>
          {/* Profile */}
          <div className="flex flex-col items-center mb-4">
            <img
              src={user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=1e3a5f&color=ffffff&size=100`}
              onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=1e3a5f&color=ffffff&size=100`; }}
              className="w-16 h-16 rounded-full mb-2 border border-gray-700"
              alt="profile"
            />
            <h3 className="text-white font-semibold">{user?.name}</h3>
            <p className="text-gray-400 text-sm">{user?.email}</p>
          </div>

          <button
            onClick={() => navigate(-1)}
            className="w-full text-left text-blue-400 hover:text-blue-300 text-sm transition mt-2"
          >
            ← Back to Dashboard
          </button>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 py-2 rounded font-medium transition"
        >
          Logout
        </button>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen">

        {/* Header */}
        <div className="w-full bg-[#161b22] border-b border-gray-700 px-8 py-4 flex justify-between items-center shadow-md">
          <p className="text-sm text-gray-400">
            <span
              className="text-blue-400 cursor-pointer hover:underline"
              onClick={() => navigate("/assigneedashboard")}
            >
              Issue Dashboard
            </span>
            {" / "}
            <span className="text-gray-300">Issue Details</span>
          </p>
          <h1 className="font-semibold text-white text-lg ml-auto">Issue Tracking System</h1>
        </div>

        <div className="p-6 pb-16 flex-1">

          {loading && <div className="text-center text-gray-400 mt-20">Loading...</div>}
          {error && <div className="text-center text-red-400 mt-20">{error}</div>}

          {issue && (
            <div className="max-w-2xl mx-auto">

              {/* Title card */}
              <div className="bg-[#161b22] rounded-2xl border border-gray-800 p-6 mb-4">
                <div className="flex items-center gap-3 flex-wrap mb-3">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${TYPE_COLORS[issue.type] || "bg-gray-700 text-gray-300"}`}>
                    {issue.type}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${PRIORITY_COLORS[issue.priority] || ""}`}>
                    {issue.priority} Priority
                  </span>
                  <span className="text-gray-600 text-xs ml-auto">#{issue.id}</span>
                </div>

                <h1 className="text-xl font-bold text-white mb-2">{issue.summary}</h1>

                {issue.description && (
                  <p className="text-gray-400 text-sm leading-relaxed">{issue.description}</p>
                )}
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <Field label="Sprint">{issue.sprint}</Field>
                <Field label="Story Points">{issue.storyPoint}</Field>
                <Field label="Created On">{issue.createdOn}</Field>
                <Field label="Last Updated">{issue.lastUpdated}</Field>
              </div>

              {/* Tags */}
              {issue.tags && (
                <div className="bg-[#0d1117] rounded-lg p-3 border border-gray-800 mb-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {issue.tags.split(",").map((t) => t.trim()).filter(Boolean).map((tag) => (
                      <span key={tag} className="text-xs px-3 py-1 bg-gray-800 text-gray-300 rounded-full border border-gray-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Status update */}
              <div className="bg-[#161b22] rounded-2xl border border-gray-800 p-6">
                <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">
                  Update Status
                </label>
                <select
                  value={status}
                  onChange={handleStatusChange}
                  className="w-full p-3 rounded-lg bg-[#0d1117] border border-gray-700 text-white focus:border-blue-500 focus:outline-none transition mb-4"
                >
                  <option value="TODO">To Do</option>
                  <option value="DEVELOPMENT">Development</option>
                  <option value="TESTING">Testing</option>
                  <option value="COMPLETED">Completed</option>
                </select>

                <button
                  onClick={handleSave}
                  disabled={!isChanged || saving}
                  className={`w-full py-2.5 rounded-lg font-medium transition text-sm
                    ${isChanged && !saving
                      ? "bg-yellow-500 hover:bg-yellow-400 text-black"
                      : "bg-gray-700 text-gray-500 cursor-not-allowed"
                    }`}
                >
                  {saving ? "Saving..." : "Save Updates"}
                </button>
              </div>

            </div>
          )}
        </div>

        <footer className="fixed bottom-0 left-64 right-0 bg-[#161b22] border-t border-gray-800 text-center py-3 text-gray-400 text-sm z-10">
          © 2026 Issue Tracker • Premium UI 🚀
        </footer>
      </div>
    </div>
  );
}

export default AssigneeIssueDetails;