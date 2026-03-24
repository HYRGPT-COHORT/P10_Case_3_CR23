import { useEffect, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import { useNavigate } from "react-router-dom";
import { createIssue } from "../../api/issueService";
import { getProjectsByOwner } from "../../api/projectService";
import { getAllUsers } from "../../api/userService";
import toast, { Toaster } from "react-hot-toast";

// Returns true if n is a prime number
const isPrime = (n) => {
  const num = Number(n);
  if (!Number.isInteger(num) || num < 2) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return true;
};

function CreateIssue() {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [assignees, setAssignees] = useState([]);

  const [form, setForm] = useState({
    summary: "",
    description: "",
    type: "",
    priority: "",
    status: "",
    projectId: "",
    assigneeId: "",
    sprint: "",
    storyPoint: "",
    tags: "",
  });

  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  // ✅ Fetch user + projects
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (!storedUser) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    setUser(storedUser);

    const ownerId = storedUser.id || storedUser.userId;

    getProjectsByOwner(ownerId)
      .then((res) => setProjects(res.data))
      .catch((err) => console.error(err));

    getAllUsers()
      .then((res) => {
        const allUsers = res.data || [];
        setAssignees(allUsers.filter((u) => u.role === "ASSIGNEE" || u.role === "assignee"));
      })
      .catch((err) => console.error(err));
  }, []);

  // ✅ Validation (aligned with backend)
  const validate = () => {
    const err = {};

    if (!form.summary.trim()) err.summary = "Summary required";
    if (form.summary.length > 200) err.summary = "Max 200 chars";

    if (!form.type) err.type = "Select type";
    if (!form.priority) err.priority = "Select priority";
    if (!form.status) err.status = "Select status";

    if (!form.projectId) err.projectId = "Select project";
    if (!form.assigneeId) err.assigneeId = "Select assignee";

    if (!form.sprint.trim()) err.sprint = "Sprint required";

    if (!form.storyPoint || !isPrime(form.storyPoint)) {
      err.storyPoint = "Story point must be a prime number (e.g. 2, 3, 5, 7, 11)";
    }

    return err;
  };

  const handleChange = (e) => {
    const updated = { ...form, [e.target.name]: e.target.value };
    setForm(updated);
    // Re-run validation live only after first submit attempt
    if (Object.keys(errors).length > 0) {
      setErrors(validate());
    }
  };

  // ✅ FIXED SUBMIT
 const handleSubmit = async (e) => {
  e.preventDefault();

  const validationErrors = validate();
  setErrors(validationErrors);

  if (Object.keys(validationErrors).length > 0) return;

  try {
    const userId = user?.id || user?.userId;

    // ❗ HARD CHECK (VERY IMPORTANT)
    if (!userId || Number(userId) < 1) {
      toast.error("Invalid user ID");
      return;
    }

    if (!form.projectId || Number(form.projectId) < 1) {
      toast.error("Invalid project selection");
      return;
    }

  const payload = {
    summary: form.summary.trim(),
    description: form.description?.trim() || "",
    type: form.type,
    priority: form.priority,
    status: form.status,
    project: parseInt(form.projectId),
    assignee: parseInt(form.assigneeId),
    createdBy: parseInt(userId),
    sprint: form.sprint.trim(),
    storyPoint: parseInt(form.storyPoint),
    tags: form.tags?.trim() || "",
  };
    console.log("🚀 FINAL PAYLOAD:", JSON.stringify(payload, null, 2));

    await createIssue(payload);

    toast.success("Issue Created Successfully!");
    setTimeout(() => navigate("/ownerdashboard", { replace: true }), 1500);

  } catch (err) {
    console.error("❌ Full Error:", err);

    if (err.response) {
      console.error("❌ Status:", err.response.status);
      console.error("❌ Backend Response:", JSON.stringify(err.response.data, null, 2));
      const errData = err.response.data;
      const detail = errData?.errors
        ? JSON.stringify(errData.errors)
        : errData?.fieldErrors
        ? JSON.stringify(errData.fieldErrors)
        : errData?.message || JSON.stringify(errData);
      toast.error(`Error [${err.response.status}]: ${detail}`);
    } else {
      toast.error("Network / Server issue");
    }
  }
};



  const handleReset = () => {
    setForm({
      summary: "",
      description: "",
      type: "",
      priority: "",
      status: "",
      projectId: "",
      assigneeId: "",
      sprint: "",
      storyPoint: "",
      tags: "",
    });
    setErrors({});
  };

  return (
    <div className="flex bg-[#0d1117] min-h-screen text-white">
      <Toaster position="top-right" />
      <Sidebar />

      <div className="flex-1 flex flex-col min-h-screen">
        <Header />

        <div className="flex-1 p-6 flex justify-center items-start">
          <div className="w-full max-w-4xl bg-[#161b22] p-8 rounded-2xl shadow-2xl border border-gray-800">

            <h2 className="text-3xl font-bold mb-6 text-center">
              Create Issue
            </h2>

            <form className="space-y-6" onSubmit={handleSubmit}>

              {/* Summary */}
              <div>
                <input
                  type="text"
                  name="summary"
                  placeholder="Issue Summary"
                  value={form.summary}
                  onChange={handleChange}
                  className="w-full p-3 rounded-lg bg-[#0d1117] border border-gray-700 focus:border-blue-500"
                />
                {errors.summary && <p className="text-red-500 text-sm">{errors.summary}</p>}
              </div>

              {/* Type & Priority */}
              <div className="grid md:grid-cols-2 gap-4">
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  className="p-3 rounded-lg bg-[#0d1117] border border-gray-700"
                >
                  <option value="">Select Type</option>
                  <option value="BUG">Bug</option>
                  <option value="FEATURE">Feature</option>
                  <option value="TASK">Task</option>
                  <option value="ENHANCEMENT">Enhancement</option>
                </select>

                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="p-3 rounded-lg bg-[#0d1117] border border-gray-700"
                >
                  <option value="">Select Priority</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>

              {/* Status */}
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-[#0d1117] border border-gray-700"
              >

               
                <option value="">Select Status</option>
                <option value="TODO">ToDo</option>
                <option value="DEVELOPMENT">Development</option>
                <option value="TESTING">Testing</option>
                <option value="COMPLETED">Completed</option>
              </select>
              {errors.status && <p className="text-red-500 text-sm">{errors.status}</p>}

              {/* Project */}
              <select
                name="projectId"
                value={form.projectId}
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-[#0d1117] border border-gray-700"
              >
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p.projectId} value={p.projectId}>
                    {p.projectName}
                  </option>
                ))}
              </select>
              {errors.projectId && <p className="text-red-500 text-sm">{errors.projectId}</p>}

              {/* Assignee */}
              <select
                name="assigneeId"
                value={form.assigneeId}
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-[#0d1117] border border-gray-700"
              >
                <option value="">Select Assignee</option>
                {assignees.map((a) => (
                  <option key={a.id || a.userId} value={a.id || a.userId}>
                    {a.name} — {a.email}
                  </option>
                ))}
              </select>
              {errors.assigneeId && <p className="text-red-500 text-sm">{errors.assigneeId}</p>}

              {/* Description */}
              <textarea
                name="description"
                rows="3"
                placeholder="Description"
                value={form.description}
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-[#0d1117] border border-gray-700"
              />

              {/* Sprint + Story Point */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <input
                    type="text"
                    name="sprint"
                    placeholder="Sprint"
                    value={form.sprint}
                    onChange={handleChange}
                    className="w-full p-3 rounded-lg bg-[#0d1117] border border-gray-700 focus:border-blue-500"
                  />
                  {errors.sprint && <p className="text-red-500 text-xs mt-1">{errors.sprint}</p>}
                </div>

                <div>
                  <input
                    type="number"
                    name="storyPoint"
                    placeholder="Story Points (prime: 2, 3, 5, 7…)"
                    value={form.storyPoint}
                    onChange={handleChange}
                    className="w-full p-3 rounded-lg bg-[#0d1117] border border-gray-700 focus:border-blue-500"
                  />
                  {errors.storyPoint && <p className="text-red-500 text-xs mt-1">{errors.storyPoint}</p>}
                </div>
              </div>

              {/* Tags */}
              <input
                type="text"
                name="tags"
                placeholder="Tags"
                value={form.tags}
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-[#0d1117] border border-gray-700"
              />

              {/* Buttons */}
              <div className="flex justify-center gap-4">
                <button className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg">
                  Create
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-gray-600 hover:bg-gray-700 px-6 py-2 rounded-lg"
                >
                  Reset
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
      <footer className="fixed bottom-0 left-64 right-0 bg-[#161b22] border-t border-gray-800 text-center py-3 text-gray-400 text-sm z-10">
        © 2026 Issue Tracker • Easy Tracking🚀
      </footer>
    </div>
  );
}

export default CreateIssue;