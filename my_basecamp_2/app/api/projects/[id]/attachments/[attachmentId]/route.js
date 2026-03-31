import connectDB from "@/lib/mongodb";
import { Attachment } from "@/models/Attachment";
import { getAuthUser } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

// DELETE attachment
export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const attachment = await Attachment.findById(params.attachmentId);
    if (!attachment) return Response.json({ success: false, message: "Attachment not found!" }, { status: 404 });

    // Only uploader or admin can delete
    const isOwner = attachment.uploadedBy.toString() === user._id.toString();
    const isAdmin = user.role === "Admin";

    if (!isOwner && !isAdmin) {
      return Response.json({ success: false, message: "Not authorized!" }, { status: 403 });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(attachment.publicId, { resource_type: "auto" });

    // Delete from DB
    await Attachment.findByIdAndDelete(params.attachmentId);

    return Response.json({ success: true, message: "Attachment deleted!" });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}
