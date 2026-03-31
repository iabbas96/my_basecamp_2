import connectDB from "@/lib/mongodb";
import { Project } from "@/models/Project";
import { getAuthUser } from "@/lib/auth";

// GET single project
export async function GET(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const project = await Project.findById(params.id).populate("createdBy", "name email").populate("members", "name email");
    if (!project) return Response.json({ success: false, message: "Project not found!" }, { status: 404 });

    return Response.json({ success: true, project });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}

// PUT update project
export async function PUT(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const project = await Project.findById(params.id);
    if (!project) return Response.json({ success: false, message: "Project not found!" }, { status: 404 });

    if (project.createdBy.toString() !== user._id.toString()) {
      return Response.json({ success: false, message: "Not authorized!" }, { status: 403 });
    }

    const body = await request.json();
    const updated = await Project.findByIdAndUpdate(params.id, body, { new: true });
    return Response.json({ success: true, message: "Project updated!", project: updated });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}

// DELETE project
export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const project = await Project.findById(params.id);
    if (!project) return Response.json({ success: false, message: "Project not found!" }, { status: 404 });

    if (project.createdBy.toString() !== user._id.toString()) {
      return Response.json({ success: false, message: "Not authorized!" }, { status: 403 });
    }

    await Project.findByIdAndDelete(params.id);
    return Response.json({ success: true, message: "Project deleted!" });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}

// PATCH - Add member to project
export async function PATCH(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const project = await Project.findById(params.id);
    if (!project) return Response.json({ success: false, message: "Project not found!" }, { status: 404 });

    const isProjectAdmin = project.createdBy.toString() === user._id.toString() || user.role === "Admin";
    if (!isProjectAdmin) {
      return Response.json({ success: false, message: "Only admin can add members!" }, { status: 403 });
    }

    const { email } = await request.json();
    const { User } = await import("@/models/User");
    const newMember = await User.findOne({ email });

    if (!newMember) return Response.json({ success: false, message: "User not found!" }, { status: 404 });

    const alreadyMember = project.members.some(
      m => m.toString() === newMember._id.toString()
    );
    if (alreadyMember) return Response.json({ success: false, message: "User is already a member!" }, { status: 400 });

    project.members.push(newMember._id);
    await project.save();

    return Response.json({ success: true, message: `${newMember.name} added to project!` });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}
