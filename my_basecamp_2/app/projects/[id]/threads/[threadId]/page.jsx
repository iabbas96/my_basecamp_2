"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit2 } from "lucide-react";

export default function ThreadDetailPage({ params }) {
  const router = useRouter();
  const { id, threadId } = params;
  const [thread, setThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [showEditThread, setShowEditThread] = useState(false);
  const [editThread, setEditThread] = useState({ title: "", content: "" });
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchAll = async () => {
    const [userRes, threadRes, messagesRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch(`/api/projects/${id}/threads/${threadId}`),
      fetch(`/api/projects/${id}/threads/${threadId}/messages`),
    ]);

    const userData = await userRes.json();
    if (!userData.success) { router.push("/login"); return; }
    setUser(userData.user);

    const threadData = await threadRes.json();
    if (threadData.success) {
      setThread(threadData.thread);
      setEditThread({ title: threadData.thread.title, content: threadData.thread.content });
    }

    const messagesData = await messagesRes.json();
    if (messagesData.success) setMessages(messagesData.messages);

    setLoading(false);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSending(true);

    const res = await fetch(`/api/projects/${id}/threads/${threadId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    const data = await res.json();
    if (data.success) {
      setMessages([...messages, data.data]);
      setContent("");
    }
    setSending(false);
  };

  const deleteMessage = async (messageId) => {
    if (!confirm("Delete this message?")) return;
    const res = await fetch(
      `/api/projects/${id}/threads/${threadId}/messages/${messageId}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (data.success) setMessages(messages.filter((m) => m._id !== messageId));
  };

  const updateMessage = async (messageId) => {
    const res = await fetch(
      `/api/projects/${id}/threads/${threadId}/messages/${messageId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editContent }),
      }
    );
    const data = await res.json();
    if (data.success) {
      setMessages(messages.map((m) => m._id === messageId ? data.data : m));
      setEditingMessage(null);
    }
  };

  const updateThread = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/projects/${id}/threads/${threadId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editThread),
    });
    const data = await res.json();
    if (data.success) {
      setThread(data.thread);
      setShowEditThread(false);
    }
  };

  const isProjectAdmin = user && thread && (
    thread.createdBy?._id === user._id ||
    user.role === "Admin"
  );

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link 
              href={`/projects/${id}`} 
              className="flex items-center gap-1.5 text-rose-600 hover:text-rose-800 text-sm font-semibold transition-colors"
            >
              <ArrowLeft size={16} />
              Back to Project
            </Link>
            
            <span className="text-gray-300">|</span>
            
            <h1 className="text-lg font-bold text-green-600 truncate max-w-[300px]">
              {thread?.title}
            </h1>
          </div>

          {isProjectAdmin && (
            <button
              onClick={() => setShowEditThread(true)}
              className="flex items-center gap-2 bg-green-100 text-green-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-200 transition-all border border-green-200"
            >
              <Edit2 size={16} />
              Edit Thread
            </button>
          )}
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-6 flex-1 w-full">
        {/* The Thread Content */}
        <div className="bg-green-100 rounded-xl border p-6 mb-6">
          <h2 className="text-2xl font-bold text-green-600 mb-2">{thread?.title}</h2>
          <p className="text-gray-800">{thread?.content}</p>
          <p className="text-xs text-gray-800 mt-3">
            Started by {thread?.createdBy?.name} • {new Date(thread?.createdAt).toLocaleDateString()}
          </p>
        </div>

        {/*The thread Messages */}
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          Messages ({messages.length})
        </h3>

        <div className="space-y-4 mb-6">
          {messages.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border">
              <p className="text-3xl mb-3">💬</p>
              <p className="text-gray-500">No messages yet. Be the first to reply!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isOwner = msg.createdBy?._id === user?._id;
              return (
                <div
                  key={msg._id}
                  className={`flex ${isOwner ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[70%] ${isOwner ? "items-end" : "items-start"} flex flex-col`}>
                    <p className="text-small text-gray-400 mb-1 px-1">
                      {msg.createdBy?.name}
                    </p>
                    <div className={`rounded-2xl px-5 py-3 ${
                      isOwner
                        ? "bg-green-600 text-white rounded-tr-none"
                        : "bg-indigo-500  text-white rounded-tr-none"
                    }`}>
                      {editingMessage === msg._id ? (
                        <div>
                          <textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="w-full bg-white text-gray-800 border rounded-lg px-3 py-2 text-sm"
                            rows={2}
                          />
                          <div className="flex gap-2 mt-2">
                            <button
                              onClick={() => updateMessage(msg._id)}
                              className="bg-green-500 text-white px-3 py-1 rounded-lg text-xs"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingMessage(null)}
                              className="bg-gray-300 text-gray-700 px-3 py-1 rounded-lg text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm">{msg.content}</p>
                      )}
                    </div>
                    {(isOwner || user?.role === "Admin") && editingMessage !== msg._id && (
                      <div className="flex gap-2 mt-1 px-1">
                        {isOwner && (
                          <button
                            onClick={() => { setEditingMessage(msg._id); setEditContent(msg.content); }}
                            className="text-xs text-green-400 hover:text-green-500"
                          >
                            Edit
                          </button>
                        )}
                        <button
                          onClick={() => deleteMessage(msg._id)}
                          className="text-xs text-red-400 hover:text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* The Message Input */}
        <div className="bg-white rounded-xl border p-4 sticky bottom-4">
          <form onSubmit={sendMessage} className="flex gap-3">
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              type="submit"
              disabled={sending || !content.trim()}
              className="bg-green-500 text-white px-6 py-3 rounded-xl hover:bg-green-500 transition font-semibold disabled:opacity-50"
            >
              {sending ? "..." : "Send"}
            </button>
          </form>
        </div>
      </div>

      {/* Edit Thread Modal */}
      {showEditThread && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
            <h3 className="text-2xl font-bold text-green-500 mb-6">Edit Thread</h3>
            <form onSubmit={updateThread} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editThread.title}
                  onChange={(e) => setEditThread({ ...editThread, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                <textarea
                  required
                  value={editThread.content}
                  onChange={(e) => setEditThread({ ...editThread, content: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={4}
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditThread(false)}
                  className="flex-1 bg-red-500  text-white py-3 rounded-lg hover:bg-red-500 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-green-500 text-white py-3 rounded-lg hover:bg-green-500 font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
