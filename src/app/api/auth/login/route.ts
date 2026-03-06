import { NextResponse } from "next/server";
import { userStore } from "@/lib/userStore";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
        }

        const user = userStore.get(email);

        if (!user || user.password !== password) {
            return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
        }

        console.log(`[AUTH] User logged in: ${email} (ID: ${user.id})`);

        // Set auth cookie to user ID
        const response = NextResponse.json({ success: true, message: "Login successful", id: user.id });
        response.cookies.set("ghost_user_session", user.id, { path: "/", maxAge: 86400, sameSite: "strict" });

        return response;

    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
