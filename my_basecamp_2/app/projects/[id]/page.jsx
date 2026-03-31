"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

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

    const res = await fetch(`/api/projects/${id}/attachments`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (data.success) {
      setAttachments([...attachments, data.attachment]);
      setMessage("✅ File uploaded successfully!");
    } else {
      setMessage(`❌ ${data.message}`);
    }
    setUploading(false);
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
    const icons = { pdf: "📄", png: "🖼️", jpg: "🖼️", jpeg: "🖼️", txt: "📝" };
    return icons[format] || "📎";
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-gray-500">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b shadow-sm">
        <div className="flex items-center justify-between max-w-6xl px-4 py-4 mx-auto">
          <div className="flex items-center gap-3">
            <Link href="/projects" className="text-sm text-indigo-600 hover:underline">
              ← Projects
            </Link>
            <span className="text-gray-300">/</span>
            <h1 className="text-xl font-bold text-gray-800">{project?.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              project?.status === "completed"
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}>
              {project?.status}
            </span>
            {isProjectAdmin && (
              <span className="px-3 py-1 text-sm font-medium text-purple-700 bg-purple-100 rounded-full">
                👑 Admin
              </span>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-6xl px-4 py-8 mx-auto">
        {/* Project Info */}
        <div className="p-6 mb-6 bg-white border shadow-sm rounded-xl">
          <p className="text-gray-600">{project?.description || "No description"}</p>
          <p className="mt-2 text-sm text-gray-400">
            Created by {project?.createdBy?.name} • {new Date(project?.createdAt).toLocaleDateString()}
          </p>

          {/* Adding a Member Section */}
          {isProjectAdmin && (
            <div className="pt-4 mt-4 border-t">
              <button
                onClick={() => setShowAddMember(!showAddMember)}
                className="text-sm font-semibold text-indigo-600 hover:underline"
              >
                + Add Member
              </button>
              {showAddMember && (
                <form onSubmit={addMember} className="flex gap-2 mt-3">
                  <input
                    type="email"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    placeholder="Enter user email"
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                  >
                    Add
                  </button>
                </form>
              )}
              {memberMsg && (
                <p className={`text-sm mt-2 ${
                  memberMsg.includes("!") && !memberMsg.includes("already")
                    ? "text-green-600"
                    : "text-red-600"
                }`}>
                  {memberMsg}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("threads")}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === "threads"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            💬 Threads ({threads.length})
          </button>
          <button
            onClick={() => setActiveTab("attachments")}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === "attachments"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            📎 Attachments ({attachments.length})
          </button>
        </div>

        {/* THREADS TAB */}
        {activeTab === "threads" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Threads</h2>
              {isProjectAdmin && (
                <button
                  onClick={() => setShowThreadModal(true)}
                  className="px-5 py-2 font-semibold text-white transition bg-indigo-600 rounded-xl hover:bg-indigo-700"
                >
                  + New Thread
                </button>
              )}
            </div>

            {threads.length === 0 ? (
              <div className="py-16 text-center bg-white border rounded-xl">
                <p className="mb-3 text-4xl">💬</p>
                <p className="text-gray-500">No threads yet.
                  {isProjectAdmin ? " Create the first one!" : " Admin will create threads."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {threads.map((thread) => (
                  <div key={thread._id} className="p-6 transition bg-white border rounded-xl hover:shadow-sm">
                    <div className="flex items-start justify-between">
                      <Link
                        href={`/projects/${id}/threads/${thread._id}`}
                        className="flex-1"
                      >
                        <h3 className="text-lg font-bold text-gray-800 transition hover:text-indigo-600">
                          {thread.title}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 line-clamp-2">{thread.content}</p>
                        <p className="mt-2 text-xs text-gray-400">
                          By {thread.createdBy?.name} • {new Date(thread.createdAt).toLocaleDateString()}
                        </p>
                      </Link>
                      {isProjectAdmin && (
                        <div className="flex gap-2 ml-4">
                          <Link
                            href={`/projects/${id}/threads/${thread._id}`}
                            className="px-3 py-1 text-sm text-indigo-600 rounded-lg bg-indigo-50 hover:bg-indigo-100"
                          >
                            View
                          </Link>
                          <button
                            onClick={() => deleteThread(thread._id)}
                            className="px-3 py-1 text-sm text-red-600 rounded-lg bg-red-50 hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ATTACHMENTS TAB */}
        {activeTab === "attachments" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Attachments</h2>
              <label className="px-5 py-2 font-semibold text-white transition bg-indigo-600 cursor-pointer rounded-xl hover:bg-indigo-700">
                {uploading ? "Uploading..." : "+ Upload File"}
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
              <div className={`px-4 py-3 rounded-lg mb-4 ${
                message.startsWith("✅") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
              }`}>
                {message}
              </div>
            )}

            <p className="mb-4 text-sm text-gray-400">
              Allowed formats: PNG, JPG, PDF, TXT
            </p>

            {attachments.length === 0 ? (
              <div className="py-16 text-center bg-white border rounded-xl">
                <p className="mb-3 text-4xl">📎</p>
                <p className="text-gray-500">No attachments yet. Upload the first file!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {attachments.map((att) => (
                  <div key={att._id} className="p-5 transition bg-white border rounded-xl hover:shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{getFileIcon(att.format)}</span>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm truncate max-w-[150px]">
                            {att.fileName}
                          </p>
                          <p className="text-xs text-gray-400 uppercase">{att.format}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteAttachment(att._id)}
                        className="text-lg text-red-400 transition hover:text-red-600"
                      >
                        ×
                      </button>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <a
                        href={att.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2 text-sm text-center text-indigo-600 transition rounded-lg bg-indigo-50 hover:bg-indigo-100"
                      >
                        View
                      </a>
                      <a
                        href={att.fileUrl}
                        download
                        className="flex-1 py-2 text-sm text-center text-gray-600 transition rounded-lg bg-gray-50 hover:bg-gray-100"
                      >
                        Download
                      </a>
                    </div>
                    <p className="mt-2 text-xs text-gray-400">
                      By {att.uploadedBy?.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Thread Modal */}
      {showThreadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="w-full max-w-md p-8 bg-white shadow-2xl rounded-2xl">
            <h3 className="mb-6 text-2xl font-bold text-gray-800">Create New Thread</h3>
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
                <label className="block mb-1 text-sm font-medium text-gray-700">Content</label>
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
                  className="flex-1 py-3 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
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
