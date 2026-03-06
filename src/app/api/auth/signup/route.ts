import { NextResponse } from "next/server";
import { userStore, User } from "@/lib/userStore";

// Helper to generate a unique ID
const generateId = () => "user_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
        }

        if (userStore.has(email)) {
            return NextResponse.json({ error: "User already exists" }, { status: 409 });
        }

        const id = generateId();
        const newUser: User = { id, email, password };
        userStore.set(email, newUser);

        console.log(`[AUTH] User created: ${email} with ID: ${id}`);

        // Setting auth cookie for the user with their ID
        const response = NextResponse.json({ success: true, message: "User created successfully", id });
        response.cookies.set("ghost_user_session", id, { path: "/", maxAge: 86400, sameSite: "strict" });

        return response;

    } catch (error) {
        console.error("Signup error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
