"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "@/components/Logo";

export default function Blog() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const res = await fetch("/api/blog");
                const data = await res.json();
                setPosts(data);
            } catch (error) {
                console.error("Failed to fetch posts", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPosts();
    }, []);
    return (
        <main className="min-h-screen flex items-center justify-center p-4 relative">
            {/* Global Logo - Top Left */}
            <div className="absolute top-6 left-6 z-20 hidden sm:block">
                <Link href="/" className="inline-flex items-center justify-center gap-2 transition-transform hover:scale-105">
                    <Logo />
                </Link>
            </div>
            <div className="w-full max-w-4xl animate-fade-in relative z-10 pt-20 pb-10">

                {/* Header */}
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-extrabold text-slate-900">Engineering & Security Blog</h2>
                    <p className="text-gray-600 mt-2 max-w-xl mx-auto">
                        Insights, updates, and deep dives into modern encryption.
                    </p>
                </div>

                {/* Blog Posts Grid */}
                {loading ? (
                    <div className="text-center py-20">
                        <svg className="animate-spin w-8 h-8 text-purple-600 mx-auto" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-6">
                        {posts.length === 0 ? (
                            <p className="text-gray-500 col-span-2 text-center py-10">No datadocs published yet.</p>
                        ) : (
                            posts.map((post) => (
                                <Link href={`/blog/${post.slug}`} key={post.id} className="block group">
                                    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden h-full cursor-pointer border border-black/5 hover:border-purple-500/30 transition-colors">
                                        <div className="text-xs text-purple-600 font-bold tracking-wider mb-2">{post.category}</div>
                                        <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-cyan-700 transition-colors">
                                            {post.title}
                                        </h3>
                                        <p className="text-gray-600 text-sm leading-relaxed mb-4">
                                            {post.summary}
                                        </p>
                                        <div className="text-xs text-gray-500 mt-auto">
                                            {new Date(post.publishedAt).toLocaleDateString()} • {post.readTime}
                                        </div>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                )}

            </div>
        </main>
    );
}
