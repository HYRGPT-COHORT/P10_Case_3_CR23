import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getIssuesByAssignee, updateIssue } from "../../api/issueService";
import toast, { Toaster } from "react-hot-toast";

const STATUSES = ["TODO", "DEVELOPMENT", "TESTING", "COMPLETED"];

const STATUS_META = {
  TODO:        { label: "To Do",       color: "border-red-500",    badge: "bg-red-500/10 text-red-400",      dot: "bg-red-400" },
  DEVELOPMENT: { label: "Development", color: "border-yellow-500", badge: "bg-yellow-500/10 text-yellow-400", dot: "bg-yellow-400" },
  TESTING:     { label: "Testing",     color: "border-blue-500",   badge: "bg-blue-500/10 text-blue-400",    dot: "bg-blue-400" },
  COMPLETED:   { label: "Completed",   color: "border-green-500",  badge: "bg-green-500/10 text-green-400",  dot: "bg-green-400" },
};

const PRIORITY_COLORS = {
  HIGH:   "bg-red-500/10 text-red-400",
  MEDIUM: "bg-yellow-500/10 text-yellow-400",
  LOW:    "bg-green-500/10 text-green-400",
};

const TYPE_COLORS = {
  BUG:         "bg-red-900/40 text-red-300",
  FEATURE:     "bg-blue-900/40 text-blue-300",
  TASK:        "bg-purple-900/40 text-purple-300",
  ENHANCEMENT: "bg-teal-900/40 text-teal-300",
};

function AssigneeDashboard() {
  const { user, authReady, logout } = useAuth();
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const draggingIssue = useRef(null);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      navigate("/login");
      return;
    }
    const assigneeId = user.id || user.userId;
    getIssuesByAssignee(assigneeId)
      .then((res) => setIssues(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [user, authReady]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleDragStart = (e, issue) => {
    draggingIssue.current = issue;
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumn(status);
  };

  const handleDragLeave = () => setDragOverColumn(null);

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    const issue = draggingIssue.current;
    draggingIssue.current = null;
    if (!issue || issue.status === targetStatus) return;

    setIssues((prev) =>
      prev.map((i) => (i.id === issue.id ? { ...i, status: targetStatus } : i))
    );
    try {
      await updateIssue(issue.id, { status: targetStatus });
      toast.success(`Status updated to ${STATUS_META[targetStatus].label}`);
    } catch (err) {
      console.error("Status update failed:", err);
      setIssues((prev) =>
        prev.map((i) => (i.id === issue.id ? { ...i, status: issue.status } : i))
      );
      toast.error("Failed to update issue status. Please try again.");
    }
  };

  const handleDragEnd = () => {
    draggingIssue.current = null;
    setDragOverColumn(null);
  };

  const filteredIssues = issues.filter(
    (issue) =>
      issue.summary?.toLowerCase().includes(search.toLowerCase()) ||
      issue.description?.toLowerCase().includes(search.toLowerCase())
  );

  const groupedIssues = STATUSES.reduce((acc, s) => {
    acc[s] = filteredIssues.filter((i) => i.status === s);
    return acc;
  }, {});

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

          {/* Stats */}
          <div className="bg-[#0d1117] rounded-lg py-2 px-3 flex justify-between items-center mb-6">
            <span className="text-gray-400 text-sm">Issues Assigned</span>
            <span className="text-blue-400 font-semibold">{issues.length}</span>
          </div>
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
          <input
            type="text"
            placeholder="🔍 Search issues..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 max-w-md px-4 py-2 rounded-lg bg-[#0d1117] border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-all"
          />
          <h1 className="font-semibold text-white text-lg ml-auto">
            Issue Tracking System
          </h1>
        </div>

        {/* Board */}
        <div className="p-6 pb-16 flex-1">
          {loading ? (
            <div className="text-center text-gray-400 mt-20">Loading issues...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {STATUSES.map((status) => {
                const meta = STATUS_META[status];
                return (
                  <div
                    key={status}
                    onDragOver={(e) => handleDragOver(e, status)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, status)}
                    className={`bg-[#161b22] p-4 rounded-xl border-2 h-[calc(100vh-195px)] flex flex-col transition-all duration-150
                      ${dragOverColumn === status ? `${meta.color} bg-[#1c2333] scale-[1.01]` : "border-gray-800"}`}
                  >
                    {/* Column header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${meta.dot}`} />
                        <h4 className="font-semibold text-sm text-gray-200">{meta.label}</h4>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${meta.badge}`}>
                        {groupedIssues[status].length}
                      </span>
                    </div>

                    {/* Cards */}
                    <div className="space-y-3 overflow-y-auto flex-1 pr-1">
                      {groupedIssues[status].length === 0 ? (
                        <div className={`border-2 border-dashed rounded-lg p-6 text-center transition
                          ${dragOverColumn === status ? "border-gray-500 text-gray-400" : "border-gray-800 text-gray-600"}`}>
                          <p className="text-xs">Drop issue here</p>
                        </div>
                      ) : (
                        groupedIssues[status].map((issue) => (
                          <div
                            key={issue.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, issue)}
                            onDragEnd={handleDragEnd}
                            onClick={() => navigate(`/assignee/issue/${issue.id}`)}
                            className="bg-[#0d1117] p-3 rounded-lg border border-gray-700 hover:border-blue-500 cursor-grab active:cursor-grabbing active:opacity-50 active:scale-95 transition-all duration-100 select-none"
                          >
                            {/* Type + ID */}
                            <div className="flex justify-between items-start mb-2">
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${TYPE_COLORS[issue.type] || "bg-gray-700 text-gray-300"}`}>
                                {issue.type || "—"}
                              </span>
                              <span className="text-gray-600 text-[10px]">#{issue.id}</span>
                            </div>

                            {/* Summary */}
                            <p className="font-medium text-sm text-white leading-snug mb-1">
                              {issue.summary}
                            </p>

                            {/* Description */}
                            {issue.description && (
                              <p className="text-gray-500 text-xs line-clamp-2 mb-3">
                                {issue.description}
                              </p>
                            )}

                            {/* Footer */}
                            <div className="flex justify-between items-center mt-2">
                              <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${PRIORITY_COLORS[issue.priority] || ""}`}>
                                {issue.priority}
                              </span>
                              <div className="flex items-center gap-2 text-[10px] text-gray-500">
                                <span>🏃 {issue.sprint}</span>
                                <span className="text-gray-600">SP: {issue.storyPoint}</span>
                              </div>
                            </div>

                            {/* Created on */}
                            <p className="text-[10px] text-gray-600 mt-2">{issue.createdOn}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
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

export default AssigneeDashboard;
