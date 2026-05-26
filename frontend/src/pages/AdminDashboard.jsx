import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { 
  LayoutDashboard, Users, BookOpen, BarChart3, Settings, LogOut,
  Search, ChevronDown, GraduationCap, UserCheck
} from "lucide-react";
import { dashboardAPI } from "../services/api";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [overview, setOverview] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const loadAdminData = async () => {
    setError("");
    try {
      const [overviewRes, performanceRes] = await Promise.all([
        dashboardAPI.getAdminOverview(),
        dashboardAPI.getAdminPerformanceHistory()
      ]);
      setOverview(overviewRes.data);
      setAnalyses(performanceRes.data || []);
    } catch (err) {
      setError(err.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const allUsers = useMemo(() => {
    if (!overview) return [];
    const teacherUsers = (overview.teachers || []).map((teacher) => ({
      id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      role: "Teacher",
      joined: teacher.createdAt ? new Date(teacher.createdAt).toLocaleDateString() : "-"
    }));
    return teacherUsers;
  }, [overview]);

  const filteredUsers = allUsers.filter((user) => {
    const matchedText =
      user.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchedRole = roleFilter === "All Roles" || user.role === roleFilter;
    return matchedText && matchedRole;
  });

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setInfoMessage("");
    setError("");
    try {
      await dashboardAPI.analyzeAdminPerformance();
      setInfoMessage("Performance analysis stored successfully.");
      await loadAdminData();
    } catch (err) {
      setError(err.message || "Failed to store performance analysis.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] font-sans text-left relative">
      
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col fixed h-full z-20">
        <div className="p-6 border-b border-gray-800">
          <Link to="/" className="flex items-center text-xl font-bold text-white">
            <span className="mr-2">🎓</span> EduVexa
          </Link>
          <p className="text-[10px] text-gray-400 mt-4 uppercase tracking-widest font-bold">Admin Panel</p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <SidebarButton active={activeTab === "Dashboard"} onClick={() => setActiveTab("Dashboard")} icon={<LayoutDashboard size={20}/>} label="Dashboard" />
          <SidebarButton active={activeTab === "Users"} onClick={() => setActiveTab("Users")} icon={<Users size={20}/>} label="Users" />
          <SidebarButton active={activeTab === "Courses"} onClick={() => setActiveTab("Courses")} icon={<BookOpen size={20}/>} label="Courses" />
          <SidebarButton active={activeTab === "Analytics"} onClick={() => setActiveTab("Analytics")} icon={<BarChart3 size={20}/>} label="Analytics" />
          <SidebarButton active={activeTab === "Settings"} onClick={() => setActiveTab("Settings")} icon={<Settings size={20}/>} label="Settings" />
        </nav>

        <div className="p-6 border-t border-gray-800">
          <Link to="/login" className="flex items-center text-gray-400 hover:text-white transition px-4 py-3">
            <LogOut className="mr-3 w-5 h-5" /> Sign Out
          </Link>
        </div>
      </aside>

      <main className="flex-1 ml-64 p-10">
        <div className="max-w-7xl mx-auto">
          {error && <div className="mb-6 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-700">{error}</div>}
          {infoMessage && <div className="mb-6 rounded-xl bg-green-100 px-4 py-3 text-sm text-green-700">{infoMessage}</div>}

          {activeTab === "Dashboard" && (
            <>
              <header className="mb-10 text-left">
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-500 mt-1">Platform overview and teacher management.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10 text-left">
                {[
                  { label: "Total Users", value: overview?.totalUsers ?? 0, icon: <Users size={20} />, color: "bg-teal-50 text-teal-600" },
                  { label: "Total Courses", value: overview?.totalCourses ?? 0, icon: <BookOpen size={20} />, color: "bg-orange-50 text-orange-600" },
                  { label: "Teacher Count", value: overview?.teacherCount ?? 0, icon: <GraduationCap size={20} />, color: "bg-blue-50 text-blue-600" },
                  { label: "Admin Count", value: overview?.adminCount ?? 0, icon: <UserCheck size={20} />, color: "bg-green-50 text-green-600" },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400 font-medium">{stat.label}</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{loading ? "..." : stat.value}</p>
                    </div>
                    <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                      {stat.icon}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm text-left">
                <h3 className="text-lg font-bold text-gray-800 mb-6">Teachers</h3>
                <ul className="space-y-5">
                  {(overview?.teachers || []).map((teacher) => (
                    <li key={teacher._id} className="flex items-center text-gray-500 font-medium">
                      <span className="w-2 h-2 bg-teal-500 rounded-full mr-4 shrink-0"></span>
                      {teacher.name} ({teacher.email})
                    </li>
                  ))}
                  {!loading && (overview?.teachers || []).length === 0 && (
                    <li className="text-gray-400">No teachers found.</li>
                  )}
                </ul>
              </div>
            </>
          )}

          {activeTab === "Users" && (
            <div className="animate-in fade-in duration-300">
              <header className="mb-8 text-left">
                <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
                <p className="text-gray-500 mt-1">View teacher count and teacher names.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 text-left">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center"><GraduationCap size={24}/></div>
                  <div><p className="text-2xl font-bold text-gray-900">{overview?.studentCount ?? 0}</p><p className="text-xs text-gray-400 font-medium mt-0.5">Students</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center"><BookOpen size={20}/></div>
                  <div><p className="text-2xl font-bold text-gray-900">{overview?.teacherCount ?? 0}</p><p className="text-xs text-gray-400 font-medium mt-0.5">Teachers</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><UserCheck size={22}/></div>
                  <div><p className="text-2xl font-bold text-gray-900">{overview?.adminCount ?? 0}</p><p className="text-xs text-gray-400 font-medium mt-0.5">Admins</p></div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mb-6 text-left">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                  <input type="text" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Search users..." className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none bg-white shadow-sm font-medium text-sm transition" />
                </div>
                <div className="relative">
                  <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="appearance-none pl-4 pr-10 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none bg-white shadow-sm font-semibold text-sm text-gray-700 min-w-[140px]">
                    <option value="All Roles">All Roles</option>
                    <option value="Teacher">Teacher</option>
                  </select>
                  <ChevronDown className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden text-left">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs font-bold text-gray-400 uppercase bg-gray-50/50">
                      <th className="px-6 py-4">User</th><th className="px-6 py-4">Role</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">Joined</th><th className="px-6 py-4 w-12"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50/60 transition group">
                        <td className="px-6 py-4 flex items-center space-x-4">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 bg-teal-50 text-teal-600">
                            {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <div><p className="font-bold text-gray-900 leading-tight">{user.name}</p><p className="text-xs text-gray-400 font-medium mt-0.5">{user.email}</p></div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold border ${user.role === "Student" ? "bg-blue-50 text-blue-600 border-blue-100" : user.role === "Teacher" ? "bg-teal-50 text-teal-600 border-teal-100" : "bg-amber-50 text-amber-600 border-amber-100"}`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4"><span className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-green-600"><span className="w-2 h-2 rounded-full mr-2 bg-green-500"></span>active</span></td>
                        <td className="px-6 py-4 font-medium text-gray-400">{user.joined}</td>
                        <td className="px-6 py-4"></td>
                      </tr>
                    ))}
                    {!loading && filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-6 text-sm text-gray-400">No users found for this filter.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "Courses" && (
            <div className="animate-in fade-in duration-300 text-left">
              <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Course Management</h1>
                <p className="text-gray-500 mt-1">Total platform course count from backend.</p>
              </header>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-sm text-gray-400 font-medium">Total Courses</p>
                <p className="text-4xl font-bold text-gray-900 mt-2">{overview?.totalCourses ?? 0}</p>
              </div>
            </div>
          )}

          {activeTab === "Analytics" && (
            <div className="animate-in fade-in duration-300 text-left">
              <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Performance Analysis</h1>
                <p className="text-gray-500 mt-1">Generate and store platform analysis snapshots.</p>
              </header>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-6">
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="px-5 py-3 rounded-xl bg-[#1b9a96] text-white font-semibold hover:bg-teal-700 disabled:opacity-60"
                >
                  {analyzing ? "Analyzing..." : "Analyze and Store"}
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs font-bold text-gray-400 uppercase bg-gray-50/50">
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Users</th>
                      <th className="px-6 py-4">Teachers</th>
                      <th className="px-6 py-4">Courses</th>
                      <th className="px-6 py-4">Avg Completion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {analyses.map((entry) => (
                      <tr key={entry._id}>
                        <td className="px-6 py-4 text-gray-600">{new Date(entry.createdAt).toLocaleString()}</td>
                        <td className="px-6 py-4 font-semibold text-gray-900">{entry.summary?.totalUsers ?? 0}</td>
                        <td className="px-6 py-4 font-semibold text-gray-900">{entry.summary?.teacherCount ?? 0}</td>
                        <td className="px-6 py-4 font-semibold text-gray-900">{entry.summary?.totalCourses ?? 0}</td>
                        <td className="px-6 py-4 font-semibold text-gray-900">{entry.summary?.avgCompletionRate ?? 0}%</td>
                      </tr>
                    ))}
                    {!loading && analyses.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-6 text-sm text-gray-400">
                          No analysis stored yet. Click "Analyze and Store".
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "Settings" && (
            <div className="max-w-4xl text-left animate-in fade-in duration-300">
              <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Platform Settings</h1>
                <p className="text-gray-500 mt-1">Settings UI unchanged for now.</p>
              </header>
              <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-sm text-gray-500">
                  Keep this section as-is. Main work is now in user counts, teacher names, and stored performance analysis.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const SidebarButton = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`w-full flex items-center px-4 py-3 rounded-lg transition font-semibold text-left ${active ? "bg-teal-500/10 text-teal-400 border-l-4 border-teal-500 rounded-r-lg" : "text-gray-400 hover:bg-gray-800 hover:text-white"}`}>
    <span className="mr-3">{icon}</span> {label}
  </button>
);

export default AdminDashboard;
