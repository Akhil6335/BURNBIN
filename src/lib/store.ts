/**
 * store.ts
 * A simple in-memory key-value store to hold encrypted payloads and simulate a database.
 * In a real-world scenario, this should be replaced by Redis, Vercel KV, or a proper database.
 */

export interface Payload {
    id: string;
    ciphertext: string;
    iv: string;
    expiresAt: number | null; // Unix timestamp for time-based, null for "after 1 read"
    isOneTimeRead: boolean;
    passwordHash: string | null; // SHA-256 hash of the password, null if no password
}

// Attach to global object to survive Next.js HMR (Hot Module Replacement) during development
const globalForStore = globalThis as unknown as {
    payloadStore: Map<string, Payload>;
};

export const store = globalForStore.payloadStore || new Map<string, Payload>();

if (process.env.NODE_ENV !== 'production') {
    globalForStore.payloadStore = store;
}

// Helper to calculate expiration
export function calculateExpiry(timerValue: string): { expiresAt: number | null, isOneTimeRead: boolean } {
    if (timerValue === "burn" || timerValue === "1 read") {
        return { expiresAt: null, isOneTimeRead: true };
    }

    const now = Date.now();
    let addMs = 0;

    // Handle standard timers
    switch (timerValue) {
        case "1m": addMs = 60 * 1000; break;
        case "5m": addMs = 5 * 60 * 1000; break;
        case "1h": addMs = 60 * 60 * 1000; break;
        case "1d": addMs = 24 * 60 * 60 * 1000; break;
        default:
            // Handle custom time format: `${customTime.hours}h ${customTime.minutes}m ${customTime.seconds}s`
            const match = timerValue.match(/(\d+)h\s+(\d+)m\s+(\d+)s/);
            if (match) {
                const hrs = parseInt(match[1]);
                const mins = parseInt(match[2]);
                const secs = parseInt(match[3]);
                addMs = (hrs * 3600 + mins * 60 + secs) * 1000;
            } else {
                addMs = 5 * 60 * 1000; // default 5m fallback
            }
            break;
    }

    return { expiresAt: now + addMs, isOneTimeRead: false };
}

// Cleanup function to purge expired items (can be called periodically or randomly)
export function purgeExpiredPayloads() {
    const now = Date.now();
    const toDelete: string[] = [];

    store.forEach((payload, key) => {
        if (payload.expiresAt !== null && payload.expiresAt < now) {
            toDelete.push(key);
        }
    });

    toDelete.forEach(key => store.delete(key));
    console.log(`[SYSTEM PURGE] Burned ${toDelete.length} expired payloads.`);
}
