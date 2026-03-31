import connectDB from "@/lib/mongodb";
import { Thread } from "@/models/Thread";
import { Project } from "@/models/Project";
import { getAuthUser } from "@/lib/auth";

// GET single thread
export async function GET(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const thread = await Thread.findById(params.threadId)
      .populate("createdBy", "name email avatar");

    if (!thread) return Response.json({ success: false, message: "Thread not found!" }, { status: 404 });

    return Response.json({ success: true, thread });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}

// PUT update thread — ADMIN ONLY
export async function PUT(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const project = await Project.findById(params.id);
    const isProjectAdmin = project.createdBy.toString() === user._id.toString() || user.role === "Admin";

    if (!isProjectAdmin) {
      return Response.json({ success: false, message: "Only project admin can edit threads!" }, { status: 403 });
    }

    const { title, content } = await request.json();
    const thread = await Thread.findByIdAndUpdate(
      params.threadId,
      { title, content, updatedAt: Date.now() },
      { new: true }
    ).populate("createdBy", "name email");

    if (!thread) return Response.json({ success: false, message: "Thread not found!" }, { status: 404 });

    return Response.json({ success: true, message: "Thread updated!", thread });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}

// DELETE thread — ADMIN ONLY
export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const project = await Project.findById(params.id);
    const isProjectAdmin = project.createdBy.toString() === user._id.toString() || user.role === "Admin";

    if (!isProjectAdmin) {
      return Response.json({ success: false, message: "Only project admin can delete threads!" }, { status: 403 });
    }

    await Thread.findByIdAndDelete(params.threadId);
    return Response.json({ success: true, message: "Thread deleted!" });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}
