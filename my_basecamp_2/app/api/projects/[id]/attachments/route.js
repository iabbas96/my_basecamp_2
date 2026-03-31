import connectDB from "@/lib/mongodb";
import { Attachment } from "@/models/Attachment";
import { Project } from "@/models/Project";
import { getAuthUser } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

// GET all attachments for a project
export async function GET(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    const attachments = await Attachment.find({ project: params.id })
      .populate("uploadedBy", "name email");

    return Response.json({ success: true, attachments });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}

// POST upload attachment
export async function POST(request, { params }) {
  try {
    await connectDB();
    const user = await getAuthUser();
    if (!user) return Response.json({ success: false, message: "Not authenticated!" }, { status: 401 });

    // Check user is member of project
    const project = await Project.findById(params.id);
    if (!project) return Response.json({ success: false, message: "Project not found!" }, { status: 404 });

    const isMember = project.members.some(m => m.toString() === user._id.toString()) ||
      project.createdBy.toString() === user._id.toString();

    if (!isMember) return Response.json({ success: false, message: "Not a project member!" }, { status: 403 });

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) return Response.json({ success: false, message: "No file provided!" }, { status: 400 });

    // Validate format
    const fileName = file.name;
    const format = fileName.split(".").pop().toLowerCase();
    const allowedFormats = ["png", "jpg", "jpeg", "pdf", "txt"];

    if (!allowedFormats.includes(format)) {
      return Response.json({
        success: false,
        message: "Invalid file format! Allowed: png, jpg, pdf, txt"
      }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const dataUri = `data:${file.type};base64,${base64}`;

    // Upload to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(dataUri, {
      folder: `basecamp2/${params.id}`,
      resource_type: "auto",
    });

    const attachment = await Attachment.create({
      project: params.id,
      uploadedBy: user._id,
      fileName: fileName,
      fileUrl: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      format,
    });

    return Response.json({
      success: true,
      message: "Attachment uploaded!",
      attachment
    }, { status: 201 });
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}
