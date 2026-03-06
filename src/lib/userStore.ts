// userStore.ts
// Simple in-memory user store for demonstration purposes
// In a real application, this would be a proper database (PostgreSQL, MongoDB, etc.) with hashed passwords.

export interface User {
    id: string;
    email: string;
    password: string; // Storing plain text ONLY for this local dev demo
}

// Map of email -> User
export const userStore = new Map<string, User>();

// Add a dummy user for testing if needed
userStore.set("test@ghostshare.com", { id: "user_test123", email: "test@ghostshare.com", password: "password123" });
