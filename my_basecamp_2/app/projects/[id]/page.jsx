"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Eye, 
  MessageSquare, 
  Paperclip, 
  Plus, 
  UserPlus, 
  Trash2, 
  FileText, 
  Image as ImageIcon, 
  File,
  FileCode, 
  UploadCloud,
  Loader2,
  Crown,
  DownloadCloud,
  CheckCircle2,
  AlertCircle,
  User,
  ArrowLeft,
  ExternalLink,
  X
} from "lucide-react";

export default function ProjectDetailPage({ params }) {
  const router = useRouter();
  const { id } = params;
  const [project, setProject] = useState(null);
  const [user, setUser] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("threads");
  const [uploading, setUploading] = useState(false);
  const [showThreadModal, setShowThreadModal] = useState(false);
  const [threadForm, setThreadForm] = useState({ title: "", content: "" });
  const [message, setMessage] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberMsg, setMemberMsg] = useState("");
  const [showAddMember, setShowAddMember] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    const [userRes, projectRes, attachRes, threadRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch(`/api/projects/${id}`),
      fetch(`/api/projects/${id}/attachments`),
      fetch(`/api/projects/${id}/threads`),
    ]);

    const userData = await userRes.json();
    if (!userData.success) { router.push("/login"); return; }
    setUser(userData.user);

    const projectData = await projectRes.json();
    if (projectData.success) setProject(projectData.project);

    const attachData = await attachRes.json();
    if (attachData.success) setAttachments(attachData.attachments);

    const threadData = await threadRes.json();
    if (threadData.success) setThreads(threadData.threads);

    setLoading(false);
  };

  const isProjectAdmin =
    user && project && (
      project.createdBy?._id === user._id ||
      project.createdBy === user._id ||
      user.role === "Admin"
    );

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`/api/projects/${id}/attachments`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        setAttachments([...attachments, data.attachment]);
        setMessage("File uploaded successfully!"); 
      } else {
        setMessage(data.message || "Upload failed"); 
      }
    } catch (err) {
      setMessage("An error occurred during upload.");
    } finally {
      setUploading(false);
    }
  };


  const deleteAttachment = async (attachmentId) => {
    if (!confirm("Delete this attachment?")) return;
    const res = await fetch(`/api/projects/${id}/attachments/${attachmentId}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (data.success) {
      setAttachments(attachments.filter((a) => a._id !== attachmentId));
    }
  };

  const createThread = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/projects/${id}/threads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(threadForm),
    });
    const data = await res.json();
    if (data.success) {
      setThreads([data.thread, ...threads]);
      setShowThreadModal(false);
      setThreadForm({ title: "", content: "" });
    }
  };

  const deleteThread = async (threadId) => {
    if (!confirm("Delete this thread?")) return;
    const res = await fetch(`/api/projects/${id}/threads/${threadId}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) setThreads(threads.filter((t) => t._id !== threadId));
  };

  //the function to add member to project
  const addMember = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: memberEmail }),
    });
    const data = await res.json();
    setMemberMsg(data.message);
    if (data.success) {
      setMemberEmail("");
      setTimeout(() => setMemberMsg(""), 3000);
    }
  };

  const getFileIcon = (format) => {
    const iconClass = "w-5 h-5 transition-colors group-hover:text-indigo-600";
    
    const icons = {
      pdf: <FileText className={`${iconClass} text-red-500`} />,
      png: <ImageIcon className={`${iconClass} text-blue-500`} />,
      jpg: <ImageIcon className={`${iconClass} text-blue-500`} />,
      jpeg: <ImageIcon className={`${iconClass} text-blue-500`} />,
      txt: <FileText className={`${iconClass} text-gray-500`} />,
      zip: <FileCode className={`${iconClass} text-orange-500`} />,
    };

    return icons[format?.toLowerCase()] || <Paperclip className={iconClass} />;
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-gray-500">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* The Navbar */}
      <nav className="bg-white border-b shadow-sm">
        <div className="flex items-center justify-between max-w-6xl px-4 py-4 mx-auto">
          <div className="flex items-center gap-3">
            <Link 
              href="/projects" 
              className="flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-800 transition-colors"
            >
              <ArrowLeft size={16} />
              Back to Projects
            </Link>
            <span className="text-gray-300">|</span>
            <h1 className="text-1xl font-semibold text-green-500 truncate max-w-[200px] sm:max-w-none">
              {project?.title}
            </h1>
          </div>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                project?.status === "completed"
                  ? "bg-green-100 text-green-700"
                  : "bg-amber-100 text-amber-700"
              }`}>
                {project?.status === "completed" ? "completed" : "On-going"}
              </span>
              
              {isProjectAdmin && (
                <div className="flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-green-700 border border-green-100 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  <Crown size={12} />
                  Admin
                </div>
              )}
            </div>
        </div>
      </nav>

      <div className="max-w-6xl px-4 py-8 mx-auto">
        {/* Project Info */}
        <div className="p-6 mb-6 bg-green-100 border shadow-sm rounded-xl">
          <p className="text-green-500">{project?.description || "No description"}</p>
          <p className="mt-2 text-sm text-gray-800">
            Created by {project?.createdBy?.name} • {new Date(project?.createdAt).toLocaleDateString()}
          </p>

          {/* Adding a Member Section */}
        {isProjectAdmin && (
          <div className="pt-6 mt-6 border-t border-gray-50">
            <button
              onClick={() => setShowAddMember(!showAddMember)}
              className={`flex items-center gap-2 text-sm font-bold transition ${
                showAddMember 
                  ? "text-red-600 hover:text-red-700" 
                  : "text-green-600 hover:text-green-700"
              }`}
            >
              {showAddMember ? <X size={16} /> : <UserPlus size={16} />}
              {showAddMember ? "Cancel" : "Add Member"}
            </button>

            {showAddMember && (
              <form onSubmit={addMember} className="flex gap-2 mt-4 animate-in fade-in slide-in-from-top-2">
                <input
                  type="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="Enter team member's email"
                  className="flex-1 px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50 focus:bg-white transition-all"
                  required
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-bold text-white bg-green-600 rounded-xl hover:bg-green-700 shadow-md shadow-indigo-100 transition"
                >
                  Add
                </button>
              </form>
            )}

            {memberMsg && (
              <div className={`flex items-center gap-2 text-sm mt-3 font-medium animate-in zoom-in-95 duration-200 ${
                memberMsg.includes("!") && !memberMsg.includes("already")
                  ? "text-green-600"
                  : "text-red-500"
              }`}>
                {memberMsg.includes("!") && !memberMsg.includes("already") ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <AlertCircle size={16} />
                )}
                <span>{memberMsg}</span>
              </div>
            )}
          </div>
        )}
        </div>

        {/* Tabs */}
        <div className="flex gap-3 mb-8 p-1.5 bg-gray-200/50 w-fit rounded-2xl">
          <button
            onClick={() => setActiveTab("threads")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all duration-200 ${
              activeTab === "threads"
                ? "bg-white text-green-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-100/50"
            }`}
          >
            <MessageSquare size={18} />
            <span>Threads</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md ml-1 ${
              activeTab === "threads" ? "bg-green-50 text-green-600" : "bg-gray-200 text-gray-500"
            }`}>
              {threads.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("attachments")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all duration-200 ${
              activeTab === "attachments"
                ? "bg-white text-green-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-100/50"
            }`}
          >
            <Paperclip size={18} />
            <span>Files</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md ml-1 ${
              activeTab === "attachments" ? "bg-green-50 text-green-600" : "bg-gray-200 text-gray-500"
            }`}>
              {attachments.length}
            </span>
          </button>
        </div>


        {/* THREADS TAB */}
        {activeTab === "threads" && (
          <div className="animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <MessageSquare className="text-indigo-600" size={22} />
                <h2 className="text-xl font-bold text-gray-800">Discussion Threads</h2>
              </div>
              {isProjectAdmin && (
                <button
                  onClick={() => setShowThreadModal(true)}
                  className="flex items-center gap-2 px-5 py-2.5 font-bold text-white transition bg-green-600 rounded-xl hover:bg-green-700 shadow-md shadow-green-100"
                >
                  <Plus size={18} />
                  <span>New Thread</span>
                </button>
              )}
            </div>

            {threads.length === 0 ? (
              <div className="py-20 text-center bg-white border-2 border-dashed border-gray-100 rounded-3xl">
                <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="text-indigo-300" size={32} />
                </div>
                <p className="text-gray-500 font-medium">No threads started yet.</p>
                <p className="text-gray-400 text-sm mt-1">
                  {isProjectAdmin ? "Let's start a discussion for the team!" : "Check back later for an updates from the admin."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {threads.map((thread) => (
                  <div key={thread._id} className="group p-6 transition-all bg-white border border-gray-100 rounded-2xl hover:shadow-lg hover:border-indigo-200 transition-all duration-300">
                    <div className="flex items-start justify-between">
                      <Link
                        href={`/projects/${id}/threads/${thread._id}`}
                        className="flex-1"
                      >
                        <h3 className="text-lg font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">
                          {thread.title}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 line-clamp-2 leading-relaxed">
                          {thread.content}
                        </p>
                        <div className="mt-4 flex items-center gap-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                          <span className="flex items-center gap-1"><Plus size={12}/> {thread.createdBy?.name}</span>
                          <span>•</span>
                          <span>{new Date(thread.createdAt).toLocaleDateString()}</span>
                        </div>
                      </Link>
                      
                      <div className="flex gap-2 ml-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Link
                          href={`/projects/${id}/threads/${thread._id}`}
                          className="p-2 text-indigo-600 rounded-lg bg-indigo-50 hover:bg-indigo-600 hover:text-white transition-all"
                          title="View Thread"
                        >
                          <ExternalLink size={18} />
                        </Link>
                        {isProjectAdmin && (
                          <button
                            onClick={() => deleteThread(thread._id)}
                            className="p-2 text-red-600 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white transition-all"
                            title="Delete Thread"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ATTACHMENTS TAB */}
        {activeTab === "attachments" && (
          <div className="animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Paperclip className="text-indigo-600" size={22} />
                <h2 className="text-xl font-bold text-gray-800">Project Files</h2>
              </div>
              
              <label className={`flex items-center gap-2 px-5 py-2.5 font-bold text-white transition rounded-xl cursor-pointer shadow-md shadow-indigo-100 ${
                uploading ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
              }`}>
                {uploading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <UploadCloud size={18} />
                )}
                <span>{uploading ? "Uploading..." : "Upload File"}</span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.pdf,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>

            {message && (
              <div className={`flex items-center gap-2 px-4 py-3 rounded-xl mb-6 text-1xl font-medium animate-in slide-in-from-top-2 ${
                message.toLowerCase().includes("success") 
                  ? "bg-green-50 text-green-700 border border-green-100" 
                  : "bg-red-50 text-red-700 border border-red-100"
              }`}>
                {message.toLowerCase().includes("success") ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                <span>{message.replace(/[]/g, '').trim()}</span>
              </div>
            )}

            <div className="flex items-center gap-2 mb-6 text-1xl font-bold text-gray-400 uppercase tracking-widest bg-gray-100 w-fit px-3 py-1 rounded-md">
              <FileText size={12} />
              Formats: PNG, JPG, PDF, TXT
            </div>

            {attachments.length === 0 ? (
              <div className="py-20 text-center bg-white border-2 border-dashed border-gray-100 rounded-3xl">
                <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <File className="text-gray-300" size={32} />
                </div>
                <p className="text-gray-500 font-medium">No files attached yet.</p>
                <p className="text-gray-400 text-sm mt-1">Upload documents to share them with the team.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {attachments.map((att) => (
                  <div key={att._id} className="group p-5 transition-all bg-white border border-gray-100 rounded-2xl hover:shadow-xl hover:border-indigo-200 transition-all duration-300">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-indigo-50 transition-colors">
                          {getFileIcon(att.format)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-800 text-sm truncate max-w-[120px]" title={att.fileName}>
                            {att.fileName}
                          </p>
                          <p className="text-[10px] text-gray-400 font-black uppercase tracking-tighter">{att.format}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteAttachment(att._id)}
                        className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="flex gap-2 mb-4">
                      <a
                        href={att.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 py-2 text-1xl font-bold text-green-600 transition rounded-xl bg-green-50 hover:bg-green-600 hover:text-white"
                      >
                        <Eye size={14} /> View
                      </a>
                      <a
                        href={att.fileUrl}
                        download
                        className="flex-1 flex items-center justify-center gap-2 py-2 text-1xl font-bold text-emerald-600 transition rounded-xl bg-emerald-100 hover:bg-emerald-800 hover:text-white"
                      >
                        <DownloadCloud size={14} /> Save
                      </a>
                    </div>
                    
                    <div className="flex items-center justify-between text-1xl text-gray-400 font-medium pt-3 border-t border-gray-50">
                      <span className="flex items-center gap-1"><User size={10}/> {att.uploadedBy?.name}</span>
                      <span>{new Date(att.createdAt || Date.now()).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* The Create Thread Modal */}
      {showThreadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="w-full max-w-md p-8 bg-white shadow-2xl rounded-2xl">
            <h3 className="mb-6 text-2xl font-bold text-gray-800">Create A New Thread</h3>
            <form onSubmit={createThread} className="space-y-4">
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">Title</label>
                <input
                  type="text"
                  required
                  value={threadForm.title}
                  onChange={(e) => setThreadForm({ ...threadForm, title: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Thread title"
                />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">The Content</label>
                <textarea
                  required
                  value={threadForm.content}
                  onChange={(e) => setThreadForm({ ...threadForm, content: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={4}
                  placeholder="What do you want to discuss?"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowThreadModal(false)}
                  className="flex-1 py-3 font-semibold text-white  bg-red-600 rounded-lg hover:bg-red-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700"
                >
                  Create Thread
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
