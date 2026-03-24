import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import { updateIssue } from "../../api/issueService";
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

function EditIssue() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const issue = state?.issue;

  const [form, setForm] = useState({
    summary:     issue?.summary     || "",
    description: issue?.description || "",
    type:        issue?.type        || "",
    priority:    issue?.priority    || "",
    status:      issue?.status      || "",
    sprint:      issue?.sprint      || "",
    storyPoint:  issue?.storyPoint  || "",
    tags:        issue?.tags        || "",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (!issue) {
    return (
      <div className="flex bg-[#0d1117] min-h-screen text-white items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">No issue data found.</p>
          <button onClick={() => navigate(-1)} className="bg-blue-600 px-4 py-2 rounded-lg">Go Back</button>
        </div>
      </div>
    );
  }

  const validate = () => {
    const err = {};
    if (!form.summary.trim() || form.summary.length < 2) err.summary = "Min 2 characters required";
    if (form.summary.length > 200) err.summary = "Max 200 characters";
    if (!form.type) err.type = "Required";
    if (!form.priority) err.priority = "Required";
    if (!form.status) err.status = "Required";
    if (!form.sprint.trim()) err.sprint = "Required";
    if (!form.storyPoint || !isPrime(form.storyPoint)) err.storyPoint = "Must be a prime number (e.g. 2, 3, 5, 7, 11)";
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);
    try {
      await updateIssue(issue.id, {
        summary:     form.summary.trim(),
        description: form.description?.trim() || "",
        type:        form.type,
        priority:    form.priority,
        status:      form.status,
        sprint:      form.sprint.trim(),
        storyPoint:  Number(form.storyPoint),
        tags:        form.tags?.trim() || "",
        lastUpdated: new Date().toISOString().split("T")[0],
      });
      toast.success("Issue updated successfully!");
      setTimeout(() => navigate(`/ownerdashboard/issuedetails/${issue.id}`), 1500);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full p-3 rounded-lg bg-[#0d1117] border border-gray-700 focus:border-blue-500 focus:outline-none transition";
  const labelCls = "block text-xs text-gray-400 uppercase tracking-wider mb-1";

  return (
    <div className="flex bg-[#0d1117] min-h-screen text-white">
      <Toaster position="top-right" />
      <Sidebar />

      <div className="flex-1 flex flex-col min-h-screen">
        <Header />

        <div className="p-6 flex-1">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 transition"
          >
            ← Back
          </button>

          <div className="max-w-4xl mx-auto bg-[#161b22] p-8 rounded-2xl border border-gray-800 shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">Edit Issue <span className="text-gray-600 text-lg">#{issue.id}</span></h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Summary */}
              <div>
                <label className={labelCls}>Summary</label>
                <input name="summary" value={form.summary} onChange={handleChange} className={inputCls} placeholder="Issue summary" />
                {errors.summary && <p className="text-red-400 text-xs mt-1">{errors.summary}</p>}
              </div>

              {/* Description */}
              <div>
                <label className={labelCls}>Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={3} className={inputCls} placeholder="Description" />
              </div>

              {/* Type + Priority */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Type</label>
                  <select name="type" value={form.type} onChange={handleChange} className={inputCls}>
                    <option value="">Select Type</option>
                    <option value="BUG">Bug</option>
                    <option value="FEATURE">Feature</option>
                    <option value="TASK">Task</option>
                    <option value="ENHANCEMENT">Enhancement</option>
                  </select>
                  {errors.type && <p className="text-red-400 text-xs mt-1">{errors.type}</p>}
                </div>

                <div>
                  <label className={labelCls}>Priority</label>
                  <select name="priority" value={form.priority} onChange={handleChange} className={inputCls}>
                    <option value="">Select Priority</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                  {errors.priority && <p className="text-red-400 text-xs mt-1">{errors.priority}</p>}
                </div>
              </div>

              {/* Status */}
              <div>
                <label className={labelCls}>Status</label>
                <select name="status" value={form.status} onChange={handleChange} className={inputCls}>
                  <option value="">Select Status</option>
                  <option value="TODO">To Do</option>
                  <option value="DEVELOPMENT">Development</option>
                  <option value="TESTING">Testing</option>
                  <option value="COMPLETED">Completed</option>
                </select>
                {errors.status && <p className="text-red-400 text-xs mt-1">{errors.status}</p>}
              </div>

              {/* Sprint + Story Points */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Sprint</label>
                  <input name="sprint" value={form.sprint} onChange={handleChange} className={inputCls} placeholder="e.g. Sprint-1" />
                  {errors.sprint && <p className="text-red-400 text-xs mt-1">{errors.sprint}</p>}
                </div>

                <div>
                  <label className={labelCls}>Story Points</label>
                  <input type="number" name="storyPoint" value={form.storyPoint} onChange={handleChange} className={inputCls} placeholder="e.g. 3" />
                  {errors.storyPoint && <p className="text-red-400 text-xs mt-1">{errors.storyPoint}</p>}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className={labelCls}>Tags</label>
                <input name="tags" value={form.tags} onChange={handleChange} className={inputCls} placeholder="e.g. bug, frontend" />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 px-6 py-2 rounded-lg text-sm font-medium transition"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="bg-gray-700 hover:bg-gray-600 px-6 py-2 rounded-lg text-sm font-medium transition"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        </div>

        <footer className="fixed bottom-0 left-64 right-0 bg-[#161b22] border-t border-gray-800 text-center py-3 text-gray-400 text-sm z-10">
          © 2026 Issue Tracker • Premium UI 🚀
        </footer>
      </div>
    </div>
  );
}

export default EditIssue;