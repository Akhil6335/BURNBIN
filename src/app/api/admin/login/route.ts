import { NextResponse } from "next/server";
import { adminCredentials } from "@/lib/adminStore";

export async function POST(req: Request) {
    try {
        const { username, passcode } = await req.json();

        if (username === adminCredentials.username && passcode === adminCredentials.passcode) {
            const response = NextResponse.json({ success: true, message: "Login successful" });
            response.cookies.set("ghost_admin_session", "true", { path: "/", maxAge: 86400, sameSite: "strict" });
            return response;
        }

        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
