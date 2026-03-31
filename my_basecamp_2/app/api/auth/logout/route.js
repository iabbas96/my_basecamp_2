export async function POST() {
  return new Response(
    JSON.stringify({ success: true, message: "Logged out successfully!" }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": [
          "userToken=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax",
          "adminToken=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax",
        ].join(", "),
      },
    }
  );
}
