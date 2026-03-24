import { useEffect, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import { useNavigate } from "react-router-dom";
import { createProject } from "../../api/projectService";
import toast, { Toaster } from "react-hot-toast";
 


function CreateProject() {
 
  const today = new Date().toISOString().split("T")[0]; // "2026-03-22"
  const [form, setForm] = useState({
    name: "",
    description: "",
    ownerName: "",
    ownerId: "",
    startDate: "",
    endDate: "",
  });
 
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
 
  // ✅ AUTO FETCH LOGGED USER
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
   
    if (storedUser) {
      const user = JSON.parse(storedUser);
      const userId = user.userId || user.id;
     
      setForm(prev => ({
        ...prev,
        ownerName: user.name,
        ownerId: userId
      }));
    } else {
      toast.error("Please login first");
      navigate("/login");
    }
  }, []);
 
  const validate = () => {
    let err = {};
 
    if (!form.name.trim()) {
      err.name = "Project name is required";
    }
 
    if (!form.startDate) {
      err.startDate = "Start date required";
    } else if (form.startDate < today) {
      err.startDate = "Start date cannot be in the past";
    }
 
    if (!form.endDate) {
      err.endDate = "End date required";
    } else if (form.endDate < today) {
      err.endDate = "End date cannot be in the past";
    }
 
    if (form.startDate && form.endDate) {
      if (new Date(form.endDate) < new Date(form.startDate)) {
        err.endDate = "End date cannot be before start date";
      }
    }
 
    return err;
  };
 
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
 
    const validationErrors = validate();
    setErrors(validationErrors);
 
    if (Object.keys(validationErrors).length === 0) {
      try {
        const payload = {
          projectName: form.name.trim(),
          projectOwner: parseInt(form.ownerId),
          startDate: form.startDate,
          endDate: form.endDate
        };
 
        await createProject(payload);
        toast.success("Project Created Successfully!");
        setTimeout(() => navigate("/ownerdashboard", { replace: true }), 1500);
 
      } catch (err) {
        if (err.response) {
          const errorMsg = err.response.data?.message || err.response.statusText;
          toast.error(`Error: ${errorMsg}`);
        } else if (err.request) {
          toast.error("No response from server. Please check if backend is running.");
        } else {
          toast.error(`Error: ${err.message}`);
        }
      }
    }
  };
 
  return (
    <div className="flex bg-[#0d1117] min-h-screen text-white">
      <Toaster position="top-right" />
 
      <Sidebar />
 
<div className="flex-1 flex flex-col">
        <Header />

        <div className="flex-1 flex items-center justify-center p-6 pb-16">
          <div className="w-full max-w-3xl bg-[#161b22] p-8 rounded-xl shadow-lg border border-gray-800">
 
          <h2 className="text-2xl font-bold mb-6 text-center">
            Create Project
          </h2>
 
          <form onSubmit={handleSubmit} className="space-y-5">
 
            {/* Project Name */}
            <input
              type="text"
              name="name"
              placeholder="Enter project name"
              value={form.name}
              onChange={handleChange}
              className="w-full p-3 rounded bg-[#0d1117] border border-gray-700"
            />
            {errors.name && <p className="text-red-500">{errors.name}</p>}
 
            {/* Owner (AUTO FILLED ✅) */}
            <div>
              <label className="text-gray-400 text-sm">Project Owner</label>
              <input
                type="text"
                value={form.ownerName}
                disabled
                className="w-full p-3 rounded bg-[#0d1117] border border-gray-700 text-gray-400"
              />
            </div>
 
            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
 
              <div>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  min={today}
                  onChange={handleChange}
                  className="p-3 bg-[#0d1117] border border-gray-700 rounded w-full"
                />
                {errors.startDate && <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>}
              </div>
 
              <div>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  min={form.startDate || today}
                  onChange={handleChange}
                  className="p-3 bg-[#0d1117] border border-gray-700 rounded w-full"
                />
                {errors.endDate && <p className="text-red-500 text-sm mt-1">{errors.endDate}</p>}
              </div>
            </div>
 
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 p-3 rounded">
              Create Project
            </button>
 
          </form>
        </div>
        </div>
      </div>
      <footer className="fixed bottom-0 left-64 right-0 bg-[#161b22] border-t border-gray-800 text-center py-3 text-gray-400 text-sm z-10">
        © 2026 Issue Tracker • Premium UI 🚀
      </footer>
    </div>
  );
}
 
export default CreateProject;