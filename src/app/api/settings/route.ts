import { NextResponse } from "next/server";
import { getSettings, updateSettings } from "@/lib/settingsStore";
import { cookies } from "next/headers";

export async function GET() {
    return NextResponse.json(getSettings());
}

export async function PUT(req: Request) {
    // Basic auth check
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("ghost_admin_session");

    if (!sessionCookie || sessionCookie.value !== "true") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        updateSettings(body);
        return NextResponse.json({ success: true, settings: getSettings() });
    } catch (error: any) {
        console.error("Settings Update Error:", error);
        return NextResponse.json({ error: error.message || "Invalid data format", details: String(error) }, { status: 400 });
    }
}
