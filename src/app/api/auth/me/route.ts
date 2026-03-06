import { NextResponse } from "next/server";
import { userStore } from "@/lib/userStore";
import { cookies } from "next/headers";

export async function GET() {
    try {
        const cookieStore = await cookies();
        const sessionId = cookieStore.get("ghost_user_session")?.value;

        if (!sessionId || sessionId === "true") {
            // "true" is the old legacy cookie.
            return NextResponse.json({ authenticated: false }, { status: 401 });
        }

        // Find user by ID in the map
        let currentUser = null;
        for (const [email, user] of userStore.entries()) {
            if (user.id === sessionId) {
                currentUser = user;
                break;
            }
        }

        if (!currentUser) {
            return NextResponse.json({ authenticated: false }, { status: 401 });
        }

        return NextResponse.json({
            authenticated: true,
            user: {
                id: currentUser.id,
                email: currentUser.email
            }
        });

    } catch (error) {
        console.error("Auth status error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
