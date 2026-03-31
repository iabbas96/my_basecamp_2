import connectDB from "@/lib/mongodb";
import { User } from "@/models/User";

export async function POST(request) {
  try {
    await connectDB();
    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json(
        { success: false, message: "Please provide email and password!" },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return Response.json(
        { success: false, message: "Invalid email or password!" },
        { status: 401 }
      );
    }

    const isPasswordMatched = await user.comparePassword(password);
    if (!isPasswordMatched) {
      return Response.json(
        { success: false, message: "Invalid email or password!" },
        { status: 401 }
      );
    }

    const token = user.generateJsonWebToken();
    const adminRoles = ["Admin", "SuperAdmin"];
    const cookieName = adminRoles.includes(user.role) ? "adminToken" : "userToken";
    user.password = undefined;

    const maxAge = (Number(process.env.COOKIE_EXPIRE) || 7) * 24 * 60 * 60;

    return new Response(
      JSON.stringify({ success: true, message: "Login successful!", user, token }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": `${cookieName}=${token}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax`,
        },
      }
    );
  } catch (error) {
    return Response.json({ success: false, message: error.message }, { status: 500 });
  }
}
