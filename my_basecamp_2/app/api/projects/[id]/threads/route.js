import connectDB from "@/lib/mongodb";
import { Thread } from "@/models/Thread";
import { Project } from "@/models/Project";
import { getAuthUser } from "@/lib/auth";

// GET all threads for a project
export async function GET(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const threads = await Thread.find({ project: params.id })
      .populate("createdBy", "name email avatar")
      .sort({ createdAt: -1 });

    return Response.json({ success: true, threads });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}

// POST create thread — ADMIN ONLY
export async function POST(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    // Check if user is project admin (creator)
    const project = await Project.findById(params.id);
    if (!project) return Response.json({ success: false, message: "Project not found!" }, { status: 404 });

    const isProjectAdmin = project.createdBy.toString() === user._id.toString() || user.role === "Admin";
    if (!isProjectAdmin) {
      return Response.json({
        success: false,
        message: "Only project admin can create threads!"
      }, { status: 403 });
    }

    const { title, content } = await request.json();

    if (!title || !content) {
      return Response.json({ success: false, message: "Title and content are required!" }, { status: 400 });
    }

    const thread = await Thread.create({
      project: params.id,
      title,
      content,
      createdBy: user._id,
    });

    await thread.populate("createdBy", "name email");

    return Response.json({ success: true, message: "Thread created!", thread }, { status: 201 });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}
