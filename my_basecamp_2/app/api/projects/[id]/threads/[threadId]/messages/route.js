import connectDB from "@/lib/mongodb";
import { Message } from "@/models/Message";
import { Project } from "@/models/Project";
import { getAuthUser } from "@/lib/auth";

// GET all messages for a thread
export async function GET(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const messages = await Message.find({ thread: params.threadId })
      .populate("createdBy", "name email avatar")
      .sort({ createdAt: 1 });

    return Response.json({ success: true, messages });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}

// POST create message — ANY PROJECT MEMBER
export async function POST(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    // Check user is member of project
    const project = await Project.findById(params.id);
    if (!project) return Response.json({ success: false, message: "Project not found!" }, { status: 404 });

    const isMember =
      project.members.some(m => m.toString() === user._id.toString()) ||
      project.createdBy.toString() === user._id.toString();

    if (!isMember) {
      return Response.json({ success: false, message: "Not a project member!" }, { status: 403 });
    }

    const { content } = await request.json();
    if (!content) return Response.json({ success: false, message: "Content is required!" }, { status: 400 });

    const message = await Message.create({
      thread: params.threadId,
      project: params.id,
      content,
      createdBy: user._id,
    });

    await message.populate("createdBy", "name email avatar");

    return Response.json({ success: true, message: "Message posted!", data: message }, { status: 201 });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}
