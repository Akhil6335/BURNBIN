import Link from "next/link";
import { notFound } from "next/navigation";
import { blogStore } from "@/lib/blogStore";
import ReactMarkdown from 'react-markdown';
import Logo from "@/components/Logo";

// For App Router, we fetch data on the server component
async function getPost(slug: string) {
    // In production this would query a real DB using the slug
    const post = Array.from(blogStore.values()).find(p => p.slug === slug);
    return post || null;
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const post = await getPost(slug);

    if (!post) {
        notFound();
    }

    return (
        <main className="min-h-screen p-4 relative">
            {/* Global Logo - Top Left */}
            <div className="absolute top-6 left-6 z-20 hidden sm:block">
                <Link href="/" className="inline-flex items-center justify-center gap-2 transition-transform hover:scale-105">
                    <Logo />
                </Link>
            </div>
            <article className="w-full max-w-3xl mx-auto pt-24 pb-20 animate-fade-in">
                <Link href="/blog" className="inline-flex items-center text-gray-500 hover:text-cyan-400 transition-colors mb-8 text-sm font-mono tracking-widest uppercase">
                    <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to DATABANK
                </Link>

                <header className="mb-12">
                    <div className="flex items-center gap-4 text-xs font-mono tracking-wider mb-4">
                        <span className="text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">{post.category}</span>
                        <span className="text-gray-500">{new Date(post.publishedAt).toLocaleDateString()}</span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-500">{post.readTime}</span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight mb-6">
                        {post.title}
                    </h1>

                    <p className="text-xl text-gray-600 leading-relaxed max-w-2xl border-l-2 border-cyan-500/30 pl-4 py-1 italic">
                        {post.summary}
                    </p>
                </header>

                <div className="prose prose-purple max-w-none text-gray-700">
                    <ReactMarkdown
                        components={{
                            h2: ({ node, ...props }) => <h2 className="text-2xl font-bold text-slate-900 mt-12 mb-6 tracking-wide" {...props} />,
                            h3: ({ node, ...props }) => <h3 className="text-xl font-bold text-slate-900 mt-8 mb-4 tracking-wide" {...props} />,
                            p: ({ node, ...props }) => <p className="leading-relaxed mb-6 text-gray-700" {...props} />,
                            ul: ({ node, ...props }) => <ul className="list-disc pl-6 mb-6 text-gray-700" {...props} />,
                            li: ({ node, ...props }) => <li className="mb-2" {...props} />,
                            code: ({ node, className, children, ...props }: any) => {
                                const match = /language-(\w+)/.exec(className || '');
                                return !match
                                    ? <code className="bg-slate-100 text-cyan-600 px-1.5 py-0.5 rounded border border-black/5 font-mono text-sm" {...props}>{children}</code>
                                    : <code className="block bg-slate-50 text-gray-800 p-4 rounded-lg border border-black/5 font-mono text-sm overflow-x-auto my-6 shadow-sm" {...props}>{children}</code>
                            }
                        }}
                    >
                        {post.content}
                    </ReactMarkdown>
                </div>
            </article>
        </main>
    );
}
