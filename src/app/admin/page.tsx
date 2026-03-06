"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [posts, setPosts] = useState<any[]>([]);
    const [editingPost, setEditingPost] = useState<any>(null);
    const [siteNameInput, setSiteNameInput] = useState("");
    const [logoBase64Input, setLogoBase64Input] = useState<string | null>(null);
    const [newAdminUser, setNewAdminUser] = useState("");
    const [currentAdminPass, setCurrentAdminPass] = useState("");
    const [newAdminPass, setNewAdminPass] = useState("");
    const [showCurrentPass, setShowCurrentPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const router = useRouter();
    const editorRef = useRef<HTMLDivElement>(null);

    const fetchPosts = async () => {
        try {
            const res = await fetch(`/api/blog?t=${Date.now()}`);
            const data = await res.json();
            setPosts(data);
        } catch (e) {
            console.error(e);
        }
    };

    const fetchSettings = async () => {
        try {
            const res = await fetch(`/api/settings?t=${Date.now()}`);
            if (res.ok) {
                const data = await res.json();
                setSiteNameInput(data.siteName || "");
                setLogoBase64Input(data.logoImageBase64 || null);
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        if (activeTab === "content") {
            fetchPosts();
            setEditingPost(null);
        } else if (activeTab === "settings") {
            fetchSettings();
        }
    }, [activeTab]);

    const handleLogout = () => {
        document.cookie = "ghost_admin_session=; path=/; max-age=0;"; // Delete cookie
        router.push("/admin/login");
    };


    return (
        <main className="min-h-screen bg-slate-50 text-slate-800 font-mono flex">

            {/* Sidebar */}
            <aside className="w-64 border-r border-red-500/20 bg-white p-6 flex flex-col shadow-sm">
                <div className="flex items-center gap-3 text-red-600 mb-12">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <span className="text-xl font-bold tracking-widest uppercase">Admin</span>
                </div>

                <nav className="flex flex-col gap-2">
                    <button
                        onClick={() => setActiveTab("overview")}
                        className={`text-left px-4 py-3 rounded text-sm tracking-wide transition-colors ${activeTab === 'overview' ? 'bg-red-500/10 border-l-2 border-red-500 text-red-600' : 'hover:bg-slate-100 text-slate-500'}`}
                    >
                        SYSTEM OVERVIEW
                    </button>
                    <button
                        onClick={() => setActiveTab("users")}
                        className={`text-left px-4 py-3 rounded text-sm tracking-wide transition-colors ${activeTab === 'users' ? 'bg-red-500/10 border-l-2 border-red-500 text-red-600' : 'hover:bg-slate-100 text-slate-500'}`}
                    >
                        USER DATABANK
                    </button>
                    <button
                        onClick={() => setActiveTab("payloads")}
                        className={`text-left px-4 py-3 rounded text-sm tracking-wide transition-colors ${activeTab === 'payloads' ? 'bg-red-500/10 border-l-2 border-red-500 text-red-600' : 'hover:bg-slate-100 text-slate-500'}`}
                    >
                        ACTIVE PAYLOADS
                    </button>
                    <button
                        onClick={() => setActiveTab("settings")}
                        className={`text-left px-4 py-3 rounded text-sm tracking-wide transition-colors ${activeTab === 'settings' ? 'bg-red-500/10 border-l-2 border-red-500 text-red-600' : 'hover:bg-slate-100 text-slate-500'}`}
                    >
                        UPDATE SETTINGS
                    </button>
                    <button
                        onClick={() => setActiveTab("content")}
                        className={`text-left px-4 py-3 rounded text-sm tracking-wide transition-colors ${activeTab === 'content' ? 'bg-red-500/10 border-l-2 border-red-500 text-red-600' : 'hover:bg-slate-100 text-slate-500'}`}
                    >
                        CONTENT DIR
                    </button>
                </nav>

                <div className="mt-auto">
                    <button onClick={handleLogout} className="block text-center w-full px-4 py-2 border border-slate-300 hover:border-red-500 text-xs text-slate-500 hover:text-red-600 rounded transition-colors uppercase tracking-widest bg-transparent cursor-pointer">
                        Lock Terminal
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <section className="flex-1 p-8 overflow-y-auto">
                <header className="flex justify-between items-center mb-10 pb-4 border-b border-black/5">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 tracking-widest uppercase">Command Center</h2>
                        <p className="text-xs text-slate-500 mt-1">BURNBIN MASTER CONTROL NODE</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-green-100 text-green-700 border border-green-500/30 px-3 py-1 rounded text-xs flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            SYSTEM NOMINAL
                        </div>
                    </div>
                </header>

                {activeTab === "overview" && (
                    <div className="space-y-6">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-6">
                            <div className="bg-white border border-black/5 p-6 rounded-lg shadow-sm">
                                <div className="text-xs text-slate-500 mb-2">TOTAL ACTIVE PAYLOADS</div>
                                <div className="text-4xl text-slate-900 font-light">1,204</div>
                                <div className="text-xs text-green-600 mt-2">↑ 14% past 24h</div>
                            </div>
                            <div className="bg-white border border-black/5 p-6 rounded-lg shadow-sm">
                                <div className="text-xs text-slate-500 mb-2">BURNED THIS WEEK</div>
                                <div className="text-4xl text-slate-900 font-light">45,912</div>
                            </div>
                            <div className="bg-white border border-black/5 p-6 rounded-lg shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/10 blur-[20px] rounded-full"></div>
                                <div className="text-xs text-red-600 mb-2">NETWORK TRAFFIC WARNINGS</div>
                                <div className="text-4xl text-red-600 font-light">0</div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white border border-red-500/10 p-6 rounded-lg shadow-sm mt-8">
                            <h3 className="text-red-600 text-sm font-bold tracking-widest mb-4">CRITICAL OPERATIONS</h3>
                            <div className="flex gap-4">
                                <button className="bg-red-100 text-red-700 border border-red-500/30 hover:bg-red-600 hover:text-white px-6 py-2 rounded text-xs tracking-widest transition-colors flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    PURGE ALL DATABASES
                                </button>
                                <button className="bg-slate-100 text-slate-700 border border-slate-300 hover:border-slate-500 px-6 py-2 rounded text-xs tracking-widest transition-colors">
                                    FORCE SYSTEM RESTART
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "content" && (
                    <div className="space-y-8 animate-fade-in">
                        {/* Blog Post List */}
                        <div className="bg-white shadow-sm border border-black/5 rounded-lg p-6">
                            <h3 className="text-slate-900 text-lg font-bold tracking-widest mb-6 border-b border-black/5 pb-2">EXISTING DATADOCS</h3>
                            {posts.length === 0 ? (
                                <p className="text-slate-500 text-sm">No datadocs found in the mainframe.</p>
                            ) : (
                                <div className="space-y-4">
                                    {posts.map(post => (
                                        <div key={post.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 border border-black/5 rounded gap-4">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-bold text-slate-900 tracking-wide">{post.title}</span>
                                                    {post.isCorePage && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded border border-red-500/30">CORE</span>}
                                                </div>
                                                <div className="text-xs text-slate-500 font-mono mt-1">{post.category} • {new Date(post.publishedAt).toLocaleDateString()}</div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Link href={post.isCorePage ? `/${post.slug}` : `/blog/${post.slug}`} target="_blank" className="px-3 py-1.5 text-xs border border-black/10 hover:border-cyan-500 text-slate-600 hover:text-cyan-600 rounded transition-colors bg-white">
                                                    VIEW
                                                </Link>
                                                <button onClick={() => {
                                                    setEditingPost(post);
                                                    setTimeout(() => editorRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
                                                }} className="px-3 py-1.5 text-xs border border-black/10 hover:border-purple-500 text-slate-600 hover:text-purple-600 rounded transition-colors bg-white">
                                                    EDIT
                                                </button>
                                                {!post.isCorePage && (
                                                    <button onClick={async () => {
                                                        if (confirm("Are you sure you want to PERMANENTLY delete this datadoc?")) {
                                                            try {
                                                                const res = await fetch(`/api/blog/${post.id}`, { method: "DELETE" });
                                                                if (res.ok) {
                                                                    fetchPosts();
                                                                } else {
                                                                    const err = await res.json();
                                                                    alert(`Delete failed: ${err.error}`);
                                                                }
                                                            } catch (e) {
                                                                alert("Failed to connect to delete API");
                                                            }
                                                        }
                                                    }} className="px-3 py-1.5 text-xs border border-black/10 hover:border-red-500 text-slate-600 hover:text-red-600 rounded transition-colors bg-white">
                                                        DELETE
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Editor Form */}
                        <div ref={editorRef} className="bg-white shadow-sm border border-red-500/20 rounded-lg p-6">
                            <div className="flex justify-between items-center mb-6 border-b border-red-500/20 pb-2">
                                <h3 className="text-red-600 text-lg font-bold tracking-widest">
                                    {editingPost ? "EDIT DATADOC" : "PUBLISH NEW DATADOC"}
                                </h3>
                                {editingPost && (
                                    <button onClick={() => setEditingPost(null)} className="text-xs text-slate-500 hover:text-slate-800 underline">
                                        Cancel Edit
                                    </button>
                                )}
                            </div>

                            <form key={editingPost ? editingPost.id : 'new'} className="space-y-4" onSubmit={async (e) => {
                                e.preventDefault();
                                const target = e.target as typeof e.target & {
                                    title: { value: string };
                                    category: { value: string };
                                    summary: { value: string };
                                    content: { value: string };
                                };

                                const reqBody = {
                                    title: target.title.value,
                                    category: target.category.value,
                                    summary: target.summary.value,
                                    content: target.content.value
                                };

                                try {
                                    if (editingPost) {
                                        const res = await fetch(`/api/blog/${editingPost.id}`, {
                                            method: "PUT",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify(reqBody)
                                        });
                                        if (res.ok) {
                                            alert("Datadoc updated.");
                                            setEditingPost(null);
                                            fetchPosts();
                                        } else {
                                            alert("Update failed.");
                                        }
                                    } else {
                                        const res = await fetch("/api/blog", {
                                            method: "POST",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify(reqBody)
                                        });
                                        if (res.ok) {
                                            const data = await res.json();
                                            // Redirect to the newly created blog post as requested
                                            router.push(`/blog/${data.post.slug}`);
                                        } else {
                                            alert("Upload failed.");
                                        }
                                    }
                                } catch (err) {
                                    alert("Network error.");
                                }
                            }}>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs text-slate-500 tracking-widest uppercase mb-1 block">Title</label>
                                        <input name="title" defaultValue={editingPost?.title || ""} disabled={editingPost?.isCorePage} required className="w-full bg-slate-50 border border-slate-300 p-2 rounded text-slate-900 text-sm focus:border-cyan-500 outline-none transition-colors disabled:opacity-50" placeholder="Post Title" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-slate-500 tracking-widest uppercase mb-1 block">Category</label>
                                        <input name="category" defaultValue={editingPost?.category || ""} disabled={editingPost?.isCorePage} required className="w-full bg-slate-50 border border-slate-300 p-2 rounded text-slate-900 text-sm focus:border-cyan-500 outline-none transition-colors disabled:opacity-50" placeholder="SECURITY • UPDATE" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs text-slate-500 tracking-widest uppercase mb-1 block">Summary</label>
                                    <textarea name="summary" defaultValue={editingPost?.summary || ""} required className="w-full h-16 bg-slate-50 border border-slate-300 p-2 rounded text-slate-900 text-sm resize-none focus:border-cyan-500 outline-none transition-colors" placeholder="Brief description..." />
                                </div>
                                <div>
                                    <label className="text-xs text-slate-500 tracking-widest uppercase mb-1 block">Markdown Content</label>
                                    <textarea name="content" defaultValue={editingPost?.content || ""} required className="w-full h-64 bg-slate-50 border border-slate-300 p-2 rounded text-green-700 font-mono text-sm resize-y focus:border-purple-500 outline-none transition-colors" placeholder="## Start typing markdown..." />
                                </div>
                                <button type="submit" className="bg-red-100 text-red-700 border border-red-500/30 hover:bg-red-600 hover:text-white px-6 py-3 rounded text-xs tracking-widest transition-colors w-full uppercase">
                                    {editingPost ? "Update Datadoc" : "Commit to Mainframe"}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {activeTab === "settings" && (
                    <div className="space-y-8 animate-fade-in">
                        <div className="bg-white shadow-sm border border-red-500/20 rounded-lg p-6">
                            <h3 className="text-red-600 text-lg font-bold tracking-widest mb-6 border-b border-red-500/20 pb-2">
                                SITE CONFIGURATION (LOGO)
                            </h3>
                            <form className="space-y-6" onSubmit={async (e) => {
                                e.preventDefault();
                                try {
                                    const res = await fetch("/api/settings", {
                                        method: "PUT",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({
                                            siteName: siteNameInput,
                                            logoImageBase64: logoBase64Input
                                        })
                                    });
                                    if (res.ok) {
                                        alert("Settings updated. Refreshing window state...");
                                        window.location.reload(); // Hard reload to trigger layout re-render globally
                                    } else {
                                        const err = await res.json();
                                        alert(`Failed to update settings: ${err.error || err.statusText || res.status}`);
                                        console.error("Update failed:", err);
                                    }
                                } catch (e: any) {
                                    alert(`Network error: ${e.message}`);
                                }
                            }}>
                                <div>
                                    <label className="text-xs text-slate-500 tracking-widest uppercase mb-1 block">Global Site Name (Text Logo)</label>
                                    <input
                                        type="text"
                                        value={siteNameInput}
                                        onChange={(e) => setSiteNameInput(e.target.value)}
                                        required
                                        className="w-full bg-slate-50 border border-slate-300 p-2 rounded text-slate-900 text-sm focus:border-cyan-500 outline-none transition-colors max-w-md"
                                        placeholder="BURNBIN"
                                    />
                                    <p className="text-[10px] text-slate-500 mt-1">Displayed if no custom image logo is uploaded.</p>
                                </div>
                                <div className="border-t border-black/5 pt-6">
                                    <label className="text-xs text-slate-500 tracking-widest uppercase mb-2 block">Custom Image Logo (Base64)</label>
                                    <div className="flex items-start gap-6">
                                        <div className="w-32 h-32 border border-dashed border-slate-300 rounded bg-slate-50 flex items-center justify-center p-2 relative overflow-hidden group">
                                            {logoBase64Input ? (
                                                <>
                                                    <img src={logoBase64Input} alt="Preview" className="max-w-full max-h-full object-contain" />
                                                    <div className="absolute inset-0 bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            type="button"
                                                            onClick={() => setLogoBase64Input(null)}
                                                            className="text-xs text-red-400 hover:text-red-300 tracking-widest border border-red-500/50 px-2 py-1 rounded"
                                                        >
                                                            REMOVE
                                                        </button>
                                                    </div>
                                                </>
                                            ) : (
                                                <span className="text-xs text-slate-500 text-center uppercase font-mono px-2">No Image<br />(using text)</span>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                id="logo-upload"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        const reader = new FileReader();
                                                        reader.onloadend = () => {
                                                            setLogoBase64Input(reader.result as string);
                                                        };
                                                        reader.readAsDataURL(file);
                                                    }
                                                }}
                                            />
                                            <label
                                                htmlFor="logo-upload"
                                                className="inline-block bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 px-4 py-2 rounded text-xs tracking-widest cursor-pointer transition-colors"
                                            >
                                                UPLOAD NEW IMAGE
                                            </label>
                                            <p className="text-xs text-slate-500 mt-2">Recommended: PNG or SVG with transparent background, max height 64px.</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-red-500/20">
                                    <button type="submit" className="bg-red-100 text-red-700 border border-red-500/30 hover:bg-red-600 hover:text-white px-6 py-2 rounded text-xs tracking-widest transition-colors font-bold uppercase">
                                        UPDATE
                                    </button>
                                </div>
                            </form>
                        </div>

                        <div className="bg-white shadow-sm border border-red-500/20 rounded-lg p-6">
                            <h3 className="text-red-600 text-lg font-bold tracking-widest mb-6 border-b border-red-500/20 pb-2">
                                UPDATE ADMIN CREDENTIALS
                            </h3>
                            <form className="space-y-4" onSubmit={async (e) => {
                                e.preventDefault();
                                try {
                                    const res = await fetch("/api/admin/credentials", {
                                        method: "PUT",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({
                                            currentPasscode: currentAdminPass,
                                            newUsername: newAdminUser || undefined,
                                            newPasscode: newAdminPass || undefined
                                        })
                                    });
                                    if (res.ok) {
                                        alert("Admin credentials updated successfully!");
                                        setCurrentAdminPass("");
                                        setNewAdminUser("");
                                        setNewAdminPass("");
                                    } else {
                                        const err = await res.json();
                                        alert(`Failed to update credentials: ${err.error || res.statusText}`);
                                    }
                                } catch (e: any) {
                                    alert(`Network error: ${e.message}`);
                                }
                            }}>
                                <div>
                                    <label className="text-xs text-slate-500 tracking-widest uppercase mb-1 block">Current Passcode (Required)</label>
                                    <div className="relative max-w-md">
                                        <input type={showCurrentPass ? "text" : "password"} required value={currentAdminPass} onChange={e => setCurrentAdminPass(e.target.value)} className="w-full bg-slate-50 border border-slate-300 p-2 pr-10 rounded text-slate-900 text-sm focus:border-red-500 outline-none transition-colors" placeholder="********" />
                                        <button type="button" onClick={() => setShowCurrentPass(!showCurrentPass)} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-red-500 transition-colors focus:outline-none">
                                            {showCurrentPass ? (
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                            ) : (
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                            )}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs text-slate-500 tracking-widest uppercase mb-1 block">New Username (Optional)</label>
                                    <input type="text" value={newAdminUser} onChange={e => setNewAdminUser(e.target.value)} className="w-full bg-slate-50 border border-slate-300 p-2 rounded text-slate-900 text-sm focus:border-cyan-500 outline-none transition-colors max-w-md" placeholder="Leave blank to keep current" />
                                </div>
                                <div>
                                    <label className="text-xs text-slate-500 tracking-widest uppercase mb-1 block">New Passcode (Optional)</label>
                                    <div className="relative max-w-md">
                                        <input type={showNewPass ? "text" : "password"} value={newAdminPass} onChange={e => setNewAdminPass(e.target.value)} className="w-full bg-slate-50 border border-slate-300 p-2 pr-10 rounded text-slate-900 text-sm focus:border-cyan-500 outline-none transition-colors" placeholder="Leave blank to keep current" />
                                        <button type="button" onClick={() => setShowNewPass(!showNewPass)} className="absolute right-2.5 top-2.5 text-slate-400 hover:text-cyan-500 transition-colors focus:outline-none">
                                            {showNewPass ? (
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                            ) : (
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                            )}
                                        </button>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-red-500/20">
                                    <button type="submit" className="bg-red-100 text-red-700 border border-red-500/30 hover:bg-red-600 hover:text-white px-6 py-2 rounded text-xs tracking-widest transition-colors font-bold uppercase">
                                        UPDATE CREDENTIAL
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {activeTab !== "overview" && activeTab !== "content" && activeTab !== "settings" && (
                    <div className="flex items-center justify-center p-20 border border-dashed border-black/10 rounded-lg">
                        <p className="text-slate-500 tracking-widest uppercase text-sm">
                            Module [{activeTab}] currently offline.
                        </p>
                    </div>
                )}

            </section>
        </main>
    );
}
