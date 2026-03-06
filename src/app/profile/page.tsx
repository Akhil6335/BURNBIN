"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";

export default function ProfilePage() {
    const [user, setUser] = useState<{ id: string, email: string } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const router = useRouter();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch("/api/auth/me");
                const data = await res.json();

                if (!res.ok) {
                    setError("Not authenticated");
                    return;
                }

                setUser(data.user);
            } catch (err) {
                setError("Failed to load profile");
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleLogout = async () => {
        // In a real app we would call a logout endpoint that deletes the cookie.
        // For now, setting a blank cookie.
        document.cookie = "ghost_user_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        router.push("/login");
    };

    if (isLoading) {
        return (
            <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50 text-slate-900 relative">
                <div className="animate-spin w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full"></div>
            </main>
        );
    }

    if (error || !user) {
        return (
            <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50 text-slate-900 relative">
                <div className="glass-panel p-8 rounded-2xl text-center max-w-sm w-full shadow-lg">
                    <h2 className="text-xl font-bold text-red-600 mb-4 tracking-widest">ACCESS DENIED</h2>
                    <p className="text-gray-600 text-sm mb-6">You must be logged in to view your profile.</p>
                    <Link href="/login" className="inline-block w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-sm tracking-wide transition-colors">
                        Proceed to Login
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50 text-slate-900 relative">
            <div className="absolute top-6 left-6 z-20 hidden sm:block">
                <Link href="/" className="inline-flex items-center justify-center gap-2 transition-transform hover:scale-105">
                    <Logo />
                </Link>
            </div>

            <div className="w-full max-w-md animate-fade-in relative z-10">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-slate-900">
                        Agent Profile
                    </h1>
                    <p className="text-gray-600 text-sm tracking-wide">
                        Secure connection established.
                    </p>
                </div>

                <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl bg-white border border-slate-200">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center text-white text-2xl font-bold uppercase shadow-inner">
                            {user.email.charAt(0)}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 truncate max-w-[200px]" title={user.email}>
                                {user.email}
                            </h2>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-1">
                                Default Clearance Active
                            </span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">
                                Unique Agent ID
                            </label>
                            <div className="font-mono text-sm text-slate-900 flex items-center justify-between">
                                {user.id}
                                <button className="text-purple-600 hover:text-purple-800" title="Copy ID" onClick={() => { navigator.clipboard.writeText(user.id); alert('ID copied'); }}>
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                </button>
                            </div>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">
                                Primary Email
                            </label>
                            <div className="font-mono text-sm text-slate-900">
                                {user.email}
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100 flex gap-3">
                        <Link href="/" className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-sm tracking-wide transition-colors text-center">
                            Dashboard
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="flex-1 py-3 px-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-bold text-sm tracking-wide transition-colors border border-red-100"
                        >
                            Log Out
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}
