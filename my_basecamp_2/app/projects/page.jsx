"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { 
  LogOut, 
  Plus, 
  Folder, 
  User, 
  Calendar, 
  Loader2, 
  LayoutGrid,
  AlertCircle,
  X
} from "lucide-react"; 

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", description: "" });

  useEffect(() => {
    fetchUser();
    fetchProjects();
  }, []);

  const fetchUser = async () => {
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    if (!data.success) router.push("/login");
    else setUser(data.user);
  };

  const fetchProjects = async () => {
    const res = await fetch("/api/projects");
    const data = await res.json();
    if (data.success) setProjects(data.projects);
    setLoading(false);
  };

  const createProject = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      setProjects([data.project, ...projects]);
      setShowModal(false);
      setForm({ title: "", description: "" });
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
      <p className="text-gray-500 font-medium animate-pulse">Loading my basecamp 2 Workspace...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/*The Navbar */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Image src="/qwasar.png" alt="Logo" width={32} height={32} className="rounded" />
            <h1 className="text-xl font-bold text-indigo-600 hidden sm:block">My Basecamp 2</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-semibold text-gray-800">{user?.name}</span>
              <span className="text-xs text-indigo-600 font-medium uppercase tracking-wider">{user?.role}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 transition text-sm font-medium border border-red-200"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* the Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <LayoutGrid className="text-indigo-600" size={24} />
              <h2 className="text-3xl font-bold text-gray-800">My Projects</h2>
            </div>
            <p className="text-gray-500 ml-8">{projects.length} projects in your workspace</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 font-semibold"
          >
            <Plus size={20} />
            New Project
          </button>
        </div>


          {/* The Projects Grid */}
          {projects.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-gray-200 rounded-3xl py-20 flex flex-col items-center justify-center text-center">
              <div className="bg-indigo-50 p-6 rounded-full mb-4">
                <Folder className="text-indigo-400" size={48} />
              </div>
              <p className="text-gray-500 text-xl font-medium">No projects yet.</p>
              <p className="text-gray-400 mb-6 text-sm">Create your first project.</p>
              <button 
                onClick={() => setShowModal(true)}
                className="text-indigo-600 font-semibold hover:underline"
              >
                + Create your first project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Link
                  key={project._id}
                  href={`/projects/${project._id}`}
                  className="group bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-xl hover:border-indigo-400 transition-all duration-300"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-indigo-50 p-2 rounded-lg group-hover:bg-indigo-600 transition-colors">
                      <Folder className="text-indigo-600 group-hover:text-white" size={20} />
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                      project.status === "completed"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}>
                      {project.status === "completed" ? "completed" : "On-going"}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-indigo-600 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-gray-500 text-sm mb-6 line-clamp-2 leading-relaxed">
                    {project.description || "No description provided for this project."}
                  </p>
                  
                  <div className="pt-4 border-t border-gray-50 flex items-center justify-between text-[13px] text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <User size={14} className="text-gray-300" />
                      <span className="truncate max-w-[80px]">{project.createdBy?.name || 'User'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar size={14} className="text-gray-300" />
                      <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

      </div>

      {/* The Create Project Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md relative animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="bg-indigo-100 p-2 rounded-xl">
                <Plus className="text-indigo-600" size={24} />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">New Project</h3>
            </div>

            <form onSubmit={createProject} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Project Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                  placeholder="example:Backend Development"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                  rows={4}
                  placeholder="Details on what the project is all about?"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-100 text-gray-600 py-3.5 rounded-xl hover:bg-gray-200 transition font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-3.5 rounded-xl hover:bg-green-700 transition font-bold shadow-lg shadow-indigo-100"
                >
                  Start Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
