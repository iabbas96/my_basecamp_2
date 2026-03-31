import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  thread: {
    type: mongoose.Schema.ObjectId,
    ref: "Thread",
    required: true,
  },
  project: {
    type: mongoose.Schema.ObjectId,
    ref: "Project",
    required: true,
  },
  content: { type: String, required: true },
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const Message =
  mongoose.models.Message || mongoose.model("Message", messageSchema);
