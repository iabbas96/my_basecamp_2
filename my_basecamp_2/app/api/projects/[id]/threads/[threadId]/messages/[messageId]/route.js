import connectDB from "@/lib/mongodb";
import { Message } from "@/models/Message";
import { getAuthUser } from "@/lib/auth";

// PUT update message — MESSAGE OWNER ONLY
export async function PUT(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const message = await Message.findById(params.messageId);
    if (!message) return Response.json({ success: false, message: "Message not found!" }, { status: 404 });

    if (message.createdBy.toString() !== user._id.toString()) {
      return Response.json({ success: false, message: "Not authorized!" }, { status: 403 });
    }

    const { content } = await request.json();
    const updated = await Message.findByIdAndUpdate(
      params.messageId,
      { content, updatedAt: Date.now() },
      { new: true }
    ).populate("createdBy", "name email");

    return Response.json({ success: true, message: "Message updated!", data: updated });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}

// DELETE message — MESSAGE OWNER OR ADMIN
export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const message = await Message.findById(params.messageId);
    if (!message) return Response.json({ success: false, message: "Message not found!" }, { status: 404 });

    const isOwner = message.createdBy.toString() === user._id.toString();
    const isAdmin = user.role === "Admin";

    if (!isOwner && !isAdmin) {
      return Response.json({ success: false, message: "Not authorized!" }, { status: 403 });
    }

    await Message.findByIdAndDelete(params.messageId);
    return Response.json({ success: true, message: "Message deleted!" });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}
