import jwt from "jsonwebtoken";
import connectDB from "./mongodb.js";
import { User } from "../models/User.js";
import { cookies } from "next/headers";

export async function getAuthUser() {
  try {
    await connectDB();
    const cookieStore = cookies();
    const token =
      cookieStore.get("userToken")?.value ||
      cookieStore.get("adminToken")?.value;

    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await User.findById(decoded.id);
    return user;
  } catch {
    return null;
  }
}

export function generateToken(user, message, statusCode, res) {
  const token = user.generateJsonWebToken();
  const adminRoles = ["Admin", "SuperAdmin"];
  const cookieName = adminRoles.includes(user.role) ? "adminToken" : "userToken";
  user.password = undefined;

  return Response.json(
    { success: true, message, user, token },
    {
      status: statusCode,
      headers: {
        "Set-Cookie": `${cookieName}=${token}; HttpOnly; Path=/; Max-Age=${
          (Number(process.env.COOKIE_EXPIRE) || 7) * 24 * 60 * 60
        }; SameSite=Lax`,
      },
    }
  );
}
