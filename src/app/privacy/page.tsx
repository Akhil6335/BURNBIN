import Link from "next/link";
import { blogStore } from "@/lib/blogStore";
import ReactMarkdown from 'react-markdown';
import Logo from "@/components/Logo";

export default async function PrivacyPolicy() {
    const post = Array.from(blogStore.values()).find(p => p.slug === "privacy");

    if (!post) return <div className="p-10 text-center text-slate-900">Datadoc missing from mainframe.</div>;

    return (
        <main className="min-h-screen flex items-center justify-center p-4 relative">
            {/* Global Logo - Top Left */}
            <div className="absolute top-6 left-6 z-20 hidden sm:block">
                <Link href="/" className="inline-flex items-center justify-center gap-2 transition-transform hover:scale-105">
                    <Logo />
                </Link>
            </div>
            <div className="w-full max-w-3xl animate-fade-in relative z-10 pt-20 pb-10">

                {/* Header */}
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-extrabold text-slate-900">{post.title}</h2>
                    <p className="text-gray-600 mt-2">
                        {post.summary}
                    </p>
                </div>

                {/* Content */}
                <div className="glass-panel rounded-2xl p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[50px] rounded-full pointer-events-none" />

                    <div className="prose prose-purple max-w-none text-gray-700">
                        <ReactMarkdown
                            components={{
                                h3: ({ node, ...props }) => <h3 className="text-lg font-bold text-slate-900 mt-8 mb-2" {...props} />,
                                p: ({ node, ...props }) => <p className="leading-relaxed text-sm mb-4 text-gray-700" {...props} />,
                                ul: ({ node, ...props }) => <ul className="list-disc pl-5 mt-2 space-y-1 mb-4 text-sm text-gray-700" {...props} />,
                                li: ({ node, ...props }) => <li className="mb-1" {...props} />,
                                strong: ({ node, ...props }) => <strong className="font-bold text-slate-900" {...props} />
                            }}
                        >
                            {post.content}
                        </ReactMarkdown>
                    </div>
                </div>

            </div>
        </main>
    );
}
