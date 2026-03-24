


import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import { getIssueById } from "../../api/issueService";
import { getAllUsers } from "../../api/userService";

const STATUS_META = {
  TODO:        { label: "To Do",       cls: "bg-blue-500/10 text-blue-400 border-blue-500/30" },
  DEVELOPMENT: { label: "Development", cls: "bg-orange-500/10 text-orange-400 border-orange-500/30" },
  TESTING:     { label: "Testing",     cls: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30" },
  COMPLETED:   { label: "Completed",   cls: "bg-green-500/10 text-green-400 border-green-500/30" },
};

const PRIORITY_META = {
  HIGH:   "bg-red-500/10 text-red-400 border-red-500/30",
  MEDIUM: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  LOW:    "bg-green-500/10 text-green-400 border-green-500/30",
};

const TYPE_META = {
  BUG:         "bg-red-900/40 text-red-300",
  FEATURE:     "bg-blue-900/40 text-blue-300",
  TASK:        "bg-purple-900/40 text-purple-300",
  ENHANCEMENT: "bg-teal-900/40 text-teal-300",
};

function Field({ label, children }) {
  return (
    <div className="bg-[#0d1117] rounded-lg p-4 border border-gray-800">
      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{label}</p>
      <div className="text-sm text-white">{children}</div>
    </div>
  );
}

function IssueDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usersMap, setUsersMap] = useState({});

  useEffect(() => {
    // Fetch users
    getAllUsers()
      .then((res) => {
        const map = {};
        (res.data || []).forEach((u) => {
          map[String(u.id ?? u.userId)] = {
            name: u.name,
            profileImage: u.profileImage
          };
        });
        setUsersMap(map);
      })
      .catch(() => {});

    // Fetch issue
    getIssueById(id)
      .then((res) => setIssue(res.data))
      .catch(() => setError("Failed to load issue."))
      .finally(() => setLoading(false));
  }, [id]);

  const statusMeta = issue ? (STATUS_META[issue.status] || { label: issue.status, cls: "bg-gray-700 text-gray-300" }) : null;
  const priorityCls = issue ? (PRIORITY_META[issue.priority] || "bg-gray-700 text-gray-300") : "";
  const typeCls = issue ? (TYPE_META[issue.type] || "bg-gray-700 text-gray-300") : "";

  const getAssigneeId = (issue) => {
    if (!issue) return "";
    if (typeof issue.assignee === "object" && issue.assignee !== null)
      return String(issue.assignee?.id ?? issue.assignee?.userId ?? "");
    return String(issue.assignee ?? "");
  };

  const getCreatedById = (issue) => {
    if (!issue) return "";
    if (typeof issue.createdBy === "object" && issue.createdBy !== null)
      return String(issue.createdBy?.id ?? issue.createdBy?.userId ?? "");
    return String(issue.createdBy ?? "");
  };

  return (
    <div className="flex bg-[#0d1117] min-h-screen text-white">
      <Sidebar />

      <div className="flex-1 flex flex-col min-h-screen">
        <Header />

        <div className="p-6 pb-20 flex-1">
          {/* Back button */}
          <button
            onClick={() => navigate("/ownerdashboard")}
            className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 transition"
          >
            ← Back to Board
          </button>

          {loading && (
            <div className="text-center text-gray-400 mt-20">Loading issue...</div>
          )}

          {error && (
            <div className="text-center text-red-400 mt-20">{error}</div>
          )}

          {issue && (
            <div className="max-w-4xl mx-auto">
              {/* Header card */}
              <div className="bg-[#161b22] rounded-2xl border border-gray-800 p-6 mb-4">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${typeCls}`}>
                      {issue.type}
                    </span>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${statusMeta.cls}`}>
                      {statusMeta.label}
                    </span>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${priorityCls}`}>
                      {issue.priority} Priority
                    </span>
                  </div>
                  <span className="text-gray-600 text-sm shrink-0">#{issue.id}</span>
                </div>

                <h1 className="text-2xl font-bold text-white mb-3">{issue.summary}</h1>

                {issue.description && (
                  <p className="text-gray-400 text-sm leading-relaxed">{issue.description}</p>
                )}
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                <Field label="Sprint">{issue.sprint}</Field>
                <Field label="Story Points">{issue.storyPoint}</Field>
                <Field label="Assignee">
                  {getAssigneeId(issue) && usersMap[getAssigneeId(issue)] ? (
                    <div className="flex items-center gap-2">
                      <img
                        src={usersMap[getAssigneeId(issue)].profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(usersMap[getAssigneeId(issue)].name || 'User')}&background=1e3a5f&color=ffffff&size=64`}
                        onError={(e) => { 
                          e.target.onerror = null; 
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(usersMap[getAssigneeId(issue)]?.name || 'User')}&background=1e3a5f&color=ffffff&size=64`;
                        }}
                        alt={usersMap[getAssigneeId(issue)].name}
                        className="w-8 h-8 rounded-full border border-gray-600"
                      />
                      <span>{usersMap[getAssigneeId(issue)].name}</span>
                    </div>
                  ) : (
                    <span>#{issue.assignee}</span>
                  )}
                </Field>
                <Field label="Created By">
                  {getCreatedById(issue) && usersMap[getCreatedById(issue)] ? (
                    <div className="flex items-center gap-2">
                      <img
                        src={usersMap[getCreatedById(issue)].profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(usersMap[getCreatedById(issue)].name || 'User')}&background=1e3a5f&color=ffffff&size=64`}
                        onError={(e) => { 
                          e.target.onerror = null; 
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(usersMap[getCreatedById(issue)]?.name || 'User')}&background=1e3a5f&color=ffffff&size=64`;
                        }}
                        alt={usersMap[getCreatedById(issue)].name}
                        className="w-8 h-8 rounded-full border border-gray-600"
                      />
                      <span>{usersMap[getCreatedById(issue)].name}</span>
                    </div>
                  ) : (
                    <span>#{issue.createdBy}</span>
                  )}
                </Field>
                <Field label="Created On">{issue.createdOn}</Field>
                <Field label="Last Updated">{issue.lastUpdated}</Field>
              </div>

              {/* Tags */}
              {issue.tags && (
                <div className="bg-[#0d1117] rounded-lg p-4 border border-gray-800 mb-6">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {issue.tags.split(",").map((tag) => tag.trim()).filter(Boolean).map((tag) => (
                      <span key={tag} className="text-xs px-3 py-1 bg-gray-800 text-gray-300 rounded-full border border-gray-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 mb-6">
                <button
                  onClick={() => navigate(`/ownerdashboard/editissuepage`, { state: { issue } })}
                  className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg text-sm font-medium transition"
                >
                  Edit Issue
                </button>
                <button
                  onClick={() => navigate("/ownerdashboard")}
                  className="bg-gray-700 hover:bg-gray-600 px-6 py-2 rounded-lg text-sm font-medium transition"
                >
                  Cancel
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

export default IssueDetails;