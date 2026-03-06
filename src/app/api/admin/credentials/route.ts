import { NextResponse } from "next/server";
import { adminCredentials } from "@/lib/adminStore";
import { cookies } from "next/headers";

export async function PUT(req: Request) {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("ghost_admin_session");

    if (!sessionCookie || sessionCookie.value !== "true") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { currentPasscode, newUsername, newPasscode } = await req.json();

        if (currentPasscode !== adminCredentials.passcode) {
            return NextResponse.json({ error: "Incorrect current passcode" }, { status: 403 });
        }

        if (newUsername) adminCredentials.username = newUsername;
        if (newPasscode) adminCredentials.passcode = newPasscode;

        return NextResponse.json({ success: true, message: "Credentials updated" });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
