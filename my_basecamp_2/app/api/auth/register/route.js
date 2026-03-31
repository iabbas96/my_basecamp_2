import connectDB from "@/lib/mongodb";
import { User } from "@/models/User";
import { generateToken } from "@/lib/auth";

export async function POST(request) {
  try {
    await connectDB();
    const { name, email, phone, password, role } = await request.json();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return Response.json(
        { success: false, message: "User already registered!" },
        { status: 400 }
      );
    }

    const user = await User.create({ name, email, phone, password, role: role || "User" });
    return generateToken(user, "User registered successfully!", 201, null);
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}
