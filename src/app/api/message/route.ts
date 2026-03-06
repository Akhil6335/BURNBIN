import { NextResponse } from "next/server";
import { store, calculateExpiry, purgeExpiredPayloads, Payload } from "@/lib/store";

export const dynamic = 'force-dynamic';

// Helper to generate a short unique ID (6 chars)
const generateId = () => Math.random().toString(36).substring(2, 8);

export async function POST(request: Request) {
    try {
        // Run a quick cleanup of expired items
        purgeExpiredPayloads();

        const body = await request.json();
        const { ciphertext, iv, timer, passwordHash } = body;

        if (!ciphertext || !iv || !timer) {
            return NextResponse.json({ error: "Missing required payload fields" }, { status: 400 });
        }

        const id = generateId();
        const { expiresAt, isOneTimeRead } = calculateExpiry(timer);

        const payloadEntry: Payload = {
            id,
            ciphertext,
            iv,
            expiresAt,
            isOneTimeRead,
            passwordHash: passwordHash || null
        };

        store.set(id, payloadEntry);

        console.log(`[DB] Saved payload ${id}. Expires: ${isOneTimeRead ? 'After 1 Read' : new Date(expiresAt as number).toISOString()}`);

        return NextResponse.json({
            success: true,
            id: id,
            url: `/share/${id}` // We will create this dynamic route next
        });

    } catch (error) {
        console.error("Error saving payload:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

// Note: We might retrieve via GET in a dynamic route or API
// Let's allow GET for fetching the payload by ID via query param
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const providedPasswordHash = searchParams.get("ph");

    if (!id) {
        return NextResponse.json({ error: "Missing ID" }, { status: 400 });
    }

    // Run cleanup to ensure we don't return an expired item
    purgeExpiredPayloads();

    const payload = store.get(id);

    if (!payload) {
        return NextResponse.json({ error: "Payload not found or already burned" }, { status: 404 });
    }

    // If it's time-based, check strict expiry just in case
    if (payload.expiresAt !== null && Date.now() > payload.expiresAt) {
        store.delete(id);
        return NextResponse.json({ error: "Payload expired and burned" }, { status: 404 });
    }

    // If password-protected, first call without password returns requiresPassword flag
    if (payload.passwordHash) {
        if (!providedPasswordHash) {
            return NextResponse.json({ requiresPassword: true }, {
                headers: {
                    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
                    Pragma: "no-cache",
                    Expires: "0",
                },
            });
        }
        if (providedPasswordHash !== payload.passwordHash) {
            return NextResponse.json({ error: "Incorrect password" }, { status: 403 });
        }
    }

    const responseData = {
        ciphertext: payload.ciphertext,
        iv: payload.iv,
        isOneTimeRead: payload.isOneTimeRead
    };

    // If it's a "burn after reading", delete immediately from memory
    if (payload.isOneTimeRead) {
        store.delete(id);
        console.log(`[DB] Payload ${id} read and burned.`);
    }

    return NextResponse.json(responseData, {
        headers: {
            "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
            Pragma: "no-cache",
            Expires: "0",
        },
    });
}
