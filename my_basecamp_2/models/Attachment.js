import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.ObjectId,
    ref: "Project",
    required: true,
  },
  uploadedBy: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  publicId: { type: String, required: true },
  format: {
    type: String,
    enum: ["png", "jpg", "jpeg", "pdf", "txt"],
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

export const Attachment =
  mongoose.models.Attachment || mongoose.model("Attachment", attachmentSchema);
