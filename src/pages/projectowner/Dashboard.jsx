import { useEffect, useRef, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import { getProjectsByOwner, getIssuesByProject } from "../../api/projectService";
import { updateIssue } from "../../api/issueService";
import { getAllUsers } from "../../api/userService";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

const STATUSES = ["TODO", "DEVELOPMENT", "TESTING", "COMPLETED"];

const STATUS_META = {
  TODO:        { label: "To Do",       color: "border-blue-500",   badge: "bg-blue-500/10 text-blue-400",   dot: "bg-blue-400" },
  DEVELOPMENT: { label: "Development", color: "border-orange-500", badge: "bg-orange-500/10 text-orange-400", dot: "bg-orange-400" },
  TESTING:     { label: "Testing",     color: "border-yellow-500", badge: "bg-yellow-500/10 text-yellow-400", dot: "bg-yellow-400" },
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

function Dashboard() {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [issues, setIssues] = useState([]);
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState("ALL");
  const [filterAssignee, setFilterAssignee] = useState("ALL");
  const [usersMap, setUsersMap] = useState({}); // "id" → "name"
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const draggingIssue = useRef(null);
  const navigate = useNavigate();

  const selectedProject = projects.find((p) => p.projectId == selectedProjectId);

  useEffect(() => {
    //read user from localStorage
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);
    if (storedUser) {
      toast.success(`Welcome back, ${storedUser.name}! Logged in as Project Owner`);
      //fetch this owner's projects
      const ownerId = storedUser.id || storedUser.userId;
      if (ownerId) fetchProjects(ownerId);
    }

    // the array data is converted to dictionary and 
   // then the id is converted to string to 
    // match w=and then it is mapped with the name
    getAllUsers()
      .then((res) => {
        const map = {};
        (res.data || []).forEach((u) => {
          // Store the complete user object (name + profileImage)
          map[String(u.id ?? u.userId)] = {
            name: u.name,
            profileImage: u.profileImage
          };
        });

        // slow and messy
// // res.data.find(u => u.id === 7).name  // have to do this for EVERY issue
        setUsersMap(map);
      })
      .catch(() => {});   //usersMap is not critical to the page working. 
//       // It's only used for showing names in the filter dropdown.
//       //The page doesn't break — it just degrades gracefully. it shows ids instead of names.
  }, []);


  //fetching all the projects based on a particular owner id
  const fetchProjects = async (ownerId) => {
    try {
       //coming from project service
      const res = await getProjectsByOwner(ownerId);
      setProjects(res.data);
      if (res.data.length > 0) {
        const firstId = res.data[0].projectId;
        setSelectedProjectId(firstId);
        loadIssues(firstId);
      }
    } catch (err) {
      console.error(err);
    }
  };


  //getting or fetching the issues based on the particular project id 
  const loadIssues = async (projectId) => {
    try {
      const res = await getIssuesByProject(projectId);
      setIssues(res.data);
    } catch (err) {
      console.error(err);
    }
  };
//this helps to select other projects and the issues related to that project
  const handleProjectChange = (projectId) => {
    setSelectedProjectId(projectId);
    setFilterPriority("ALL");
    setFilterAssignee("ALL");
    loadIssues(projectId);
  };

  // Helper: extract assignee ID as string from an issue (handles number or object)
  //takes an issue, looks at the assignee field, and always returns the assignee's ID as a string.
  const getAssigneeId = (issue) => {
    if (typeof issue.assignee === "object" && issue.assignee !== null)
      return String(issue.assignee?.id ?? issue.assignee?.userId ?? "");
    return String(issue.assignee ?? "");
  };

  
  // Unique assignee IDs in current project, mapped to names for the dropdown
  //this method will display the names of assignee based on or who have issues
  const assigneeOptions = Array.from(
    new Set(issues.map(getAssigneeId).filter(Boolean))  //booelan remove null, "",undefined values
  ).map((id) => ({ value: id, label: usersMap[id]?.name || `User #${id}` }));




  // ── Drag-and-drop handlers ─────────────────────────────────────────────────
  //performing a memory holder action
  //user can grap/take the card 
  const handleDragStart = (e, issue) => {
    // this saves the ENTIRE issue object into draggingIssue.current 
    // so the app remembers which card is being dragged.
    draggingIssue.current = issue;
    e.dataTransfer.effectAllowed = "move";  //move is a cursor
  };
 

//user can moves over the columns
  const handleDragOver = (e, status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumn(status);
  };

  //User leaves column 

  const handleDragLeave = () => setDragOverColumn(null); //no column is hovered
//null removes the highlight from the column when the user just left, so only the column currently 
// being hovered stays highlighted.


//this will happen when the user release the card to the column
  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    const issue = draggingIssue.current; //get the save card
    draggingIssue.current = null;   //clear memory holder-his line will clear the already present present ho,der

    if (!issue || issue.status === targetStatus) return;

    // Optimistic UI update
    setIssues((prev) =>
      prev.map((i) => (i.id === issue.id ? { ...i, status: targetStatus } : i))
    );

    try {
     //  Call API to save to backend
      await updateIssue(issue.id, { status: targetStatus });
    } catch (err) {
      console.error("Status update failed:", err);
      // Revert on failure
      setIssues((prev) =>
        prev.map((i) => (i.id === issue.id ? { ...i, status: issue.status } : i))
      );
      toast.error("Failed to update issue status. Please try again.");
    }
  };

  const handleDragEnd = () => {
    draggingIssue.current = null;  // clear the dragged card
    setDragOverColumn(null);  // remove any column highlight
  };
  // ──────────────────────────────────────────────────────────────────────────
//shows the filtered issues in kanban
  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.summary?.toLowerCase().includes(search.toLowerCase()) ||
      issue.description?.toLowerCase().includes(search.toLowerCase());
    const matchesPriority = filterPriority === "ALL" || issue.priority === filterPriority;
    const matchesAssignee = filterAssignee === "ALL" || getAssigneeId(issue) === filterAssignee;
    return matchesSearch && matchesPriority && matchesAssignee;
  });


  //this will filter the issues based on status
  const groupedIssues = STATUSES.reduce((acc, s) => {
    acc[s] = filteredIssues.filter((i) => i.status === s);
    return acc;
  }, {});

  return (
    <div className="flex bg-[#0d1117] min-h-screen text-white">
      <Toaster position="top-right" />
      <Sidebar />

      <div className="flex-1 flex flex-col min-h-screen">
        <Header search={search} setSearch={setSearch} />

        <div className="p-6 pb-16 flex-1">

          {/* No projects */}
          {projects.length === 0 && (
            <div className="bg-[#161b22] border border-gray-800 rounded-xl p-6 mb-6 text-center shadow-lg">
              <h2 className="text-xl font-semibold text-gray-300 mb-2">No Projects Available</h2>
              <p className="text-gray-500 mb-4">Create a new project to start tracking issues</p>
              <button
                onClick={() => navigate("/ownerdashboard/createproject")}
                className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-md font-medium transition"
              >
                Create Project
              </button>
            </div>
          )}

          {/* Project selector + info + filters */}
          {projects.length > 0 && (
            <div className="mb-6">
              {/* Row 1: Project name + date + project switcher + create button */}
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h2 className="text-2xl font-semibold">{selectedProject?.projectName}</h2>
                  <p className="text-gray-400 text-sm">
                    Start: {selectedProject?.startDate} &nbsp;|&nbsp; End: {selectedProject?.endDate}
                  </p>
                  <p className="text-gray-500 text-xs mt-0.5">Project Owner: {user?.name?.toUpperCase()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-400 text-sm">{issues.length} issues</span>
                  <select
                    value={selectedProjectId}
                    onChange={(e) => handleProjectChange(e.target.value)}
                    className="bg-[#161b22] border border-gray-700 px-4 py-2 rounded-lg text-sm"
                  >
                    {projects.map((p) => (
                      <option key={p.projectId} value={p.projectId}>
                        {p.projectName}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => navigate("/ownerdashboard/createissue")}
                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    + Create Issue
                  </button>
                </div>
              </div>

              {/* Row 2: Filters */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <label className="text-gray-400 text-sm whitespace-nowrap">Filter by Assignee</label>
                  <select
                    value={filterAssignee}
                    onChange={(e) => setFilterAssignee(e.target.value)}
                    className="bg-[#161b22] border border-gray-700 px-3 py-1.5 rounded-lg text-sm min-w-[150px]"
                  >
                    <option value="ALL">All</option>
                    {assigneeOptions.map(({ value, label }) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-gray-400 text-sm whitespace-nowrap">Filter by Priority</label>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="bg-[#161b22] border border-gray-700 px-3 py-1.5 rounded-lg text-sm min-w-[130px]"
                  >
                    <option value="ALL">All</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                {(filterPriority !== "ALL" || filterAssignee !== "ALL") && (
                  <button
                    onClick={() => { setFilterPriority("ALL"); setFilterAssignee("ALL"); }}
                    className="text-xs text-blue-400 hover:text-blue-300 transition"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Kanban board */}
          {/* this loop creates all 4 Kanban columns with drag-and-drop support and visual highlighting. */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {STATUSES.map((status) => {
              const meta = STATUS_META[status];
              const isDragTarget = dragOverColumn === status;
              return (
                <div
                  key={status}
                  onDragOver={(e) => handleDragOver(e, status)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, status)}
                  className={`bg-[#161b22] p-4 rounded-xl border-2 h-[calc(100vh-260px)] flex flex-col transition-all duration-150
                    ${isDragTarget ? `${meta.color} bg-[#1c2333] scale-[1.01]` : "border-gray-800"}`}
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

                  {/* Issue cards */}
                  <div className="space-y-3 overflow-y-auto flex-1 pr-1">
                    {groupedIssues[status].length === 0 ? (
                      <div className={`border-2 border-dashed rounded-lg p-6 text-center transition
                        ${isDragTarget ? "border-gray-500 text-gray-400" : "border-gray-800 text-gray-600"}`}>
                        <p className="text-xs">Drop issue here</p>
                      </div>
                    ) : (
                      groupedIssues[status].map((issue) => (
                        <div
                          key={issue.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, issue)}
                          onDragEnd={handleDragEnd}
                          onClick={() => navigate(`/ownerdashboard/issuedetails/${issue.id}`)}
                          className="bg-[#0d1117] p-3 rounded-lg border border-gray-700
                            hover:border-blue-500 cursor-grab active:cursor-grabbing
                            active:opacity-50 active:scale-95 transition-all duration-100 select-none"
                        >
                          {/* Type badge */}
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
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${PRIORITY_COLORS[issue.priority] || ""}`}>
                                {issue.priority}
                              </span>
                              <div className="flex items-center gap-2 text-[10px] text-gray-500">
                                <span>🏃 {issue.sprint}</span>
                                <span className="text-gray-600">SP: {issue.storyPoint}</span>
                              </div>
                            </div>
                            {/* Assignee profile picture */}
                            {getAssigneeId(issue) && usersMap[getAssigneeId(issue)] && (
                              <img
                                src={usersMap[getAssigneeId(issue)].profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(usersMap[getAssigneeId(issue)].name || 'User')}&background=1e3a5f&color=ffffff&size=64`}
                                onError={(e) => { 
                                  e.target.onerror = null; 
                                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(usersMap[getAssigneeId(issue)]?.name || 'User')}&background=1e3a5f&color=ffffff&size=64`;
                                }}
                                alt={usersMap[getAssigneeId(issue)].name}
                                title={`Assigned to: ${usersMap[getAssigneeId(issue)].name}`}
                                className="w-6 h-6 rounded-full border border-gray-600"
                              />
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        <footer className="fixed bottom-0 left-64 right-0 bg-[#161b22] border-t border-gray-800 text-center py-3 text-gray-400 text-sm z-10">
          © 2026 Issue Tracker • Easy Tracking 🚀
        </footer>
      </div>
    </div>
  );
}

export default Dashboard;