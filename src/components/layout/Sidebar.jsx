import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getProjectsByOwner } from "../../api/projectService";
import { getIssuesByOwner } from "../../api/issueService";

function Sidebar() {

  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [projectCount, setProjectCount] = useState(0);
  const [issueCount, setIssueCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      if (user?.userId || user?.id) {
        const ownerId = user.userId || user.id;
        try {
          const [projectRes, issueRes] = await Promise.all([
            getProjectsByOwner(ownerId),
            getIssuesByOwner(ownerId),
          ]);
          setProjectCount(projectRes.data?.length || 0);
          setIssueCount(issueRes.data?.length || 0);
        } catch (err) {
          console.error("Failed to fetch counts", err);
        }
      }
    };
    fetchCount();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="w-64 h-screen sticky top-0 bg-[#161b22] border-r border-gray-800 p-5 flex flex-col justify-between shrink-0">

      {/* Profile */}
      <div>
        <div className="flex flex-col items-center mb-4">
          <img
            src={user?.profileImage || user?.profile || user?.imageUrl || user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=1e3a5f&color=ffffff&size=100`}
            onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=1e3a5f&color=ffffff&size=100`; }}
            className="w-16 h-16 rounded-full mb-2 border border-gray-700"
            alt="profile"
          />
          <h3 className="text-white font-semibold">{user?.name}</h3>
          <p className="text-gray-400 text-sm">{user?.email}</p>
        </div>

        {/* 🔥 Dynamic Stats */}
        <div className="text-gray-300 text-sm mb-6 space-y-2 text-center">
          <div className="bg-[#0d1117] rounded-lg py-2 px-3 flex justify-between items-center">
            <span className="text-gray-400">Projects</span>
            <span className="text-blue-400 font-semibold">{projectCount}</span>
          </div>
          <div className="bg-[#0d1117] rounded-lg py-2 px-3 flex justify-between items-center">
            <span className="text-gray-400">Issues Created</span>
            <span className="text-purple-400 font-semibold">{issueCount}</span>
          </div>
        </div>

        {/* Nav */}
        <div className="space-y-3">
          <p onClick={() => navigate("/ownerdashboard")} className="text-blue-400 cursor-pointer">Project Dashboard</p>
          <p onClick={() => navigate("/ownerdashboard/createproject")} className="text-gray-300 cursor-pointer">Create Project</p>
          <p onClick={() => navigate("/ownerdashboard/createissue")} className="text-gray-300 cursor-pointer">Create Issue</p>
        </div>
      </div>

      <button onClick={handleLogout} className="bg-red-500 py-2 rounded">
        Logout
      </button>
    </div>
  );
}

export default Sidebar;