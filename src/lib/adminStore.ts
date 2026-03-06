/**
 * adminStore.ts
 * A simple in-memory key-value store to hold admin credentials.
 */

const globalForAdmin = globalThis as unknown as {
    adminCredentials: { username: string; passcode: string };
};

export const adminCredentials = globalForAdmin.adminCredentials || {
    username: "admin",
    passcode: "password"
};

if (process.env.NODE_ENV !== 'production') {
    globalForAdmin.adminCredentials = adminCredentials;
}
