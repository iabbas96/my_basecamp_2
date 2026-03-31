import connectDB from "@/lib/mongodb";
import { Project } from "@/models/Project";
import { getAuthUser } from "@/lib/auth";

// GET all projects for current user
export async function GET() {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) {
      return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });
    }

    const projects = await Project.find({
      $or: [{ createdBy: user._id }, { members: user._id }],
    }).populate("createdBy", "name email");

    return Response.json({ success: true, projects });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}

// POST create a new project
export async function POST(request) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) {
      return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });
    }

    const { title, description } = await request.json();
    const project = await Project.create({
      title,
      description,
      createdBy: user._id,
      members: [user._id],
    });

    return Response.json({ success: true, message: "Project created!", project }, { status: 201 });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}
