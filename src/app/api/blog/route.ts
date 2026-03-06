import { NextResponse } from "next/server";
import { blogStore, BlogPost } from "@/lib/blogStore";

// Helper to generate a unique ID
const generateId = () => Math.random().toString(36).substring(2, 15);

// Helper to generate a URL-friendly slug from a title
const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
};

export async function GET(request: Request) {
    // Return all posts sorted by published date (newest first)
    const posts = Array.from(blogStore.values()).sort((a, b) => b.publishedAt - a.publishedAt);
    return NextResponse.json(posts);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, category, summary, content, readTime } = body;

        if (!title || !category || !summary || !content) {
            return NextResponse.json({ error: "Missing required blog Post fields" }, { status: 400 });
        }

        const id = generateId();
        let slug = generateSlug(title);

        // Ensure slug uniqueness (simple collision handling)
        let suffix = 1;
        while (Array.from(blogStore.values()).some(p => p.slug === slug)) {
            slug = `${generateSlug(title)}-${suffix}`;
            suffix++;
        }

        const newPost: BlogPost = {
            id,
            slug,
            title,
            category,
            summary,
            content,
            publishedAt: Date.now(),
            readTime: readTime || "5 min read",
        };

        blogStore.set(id, newPost);
        console.log(`[DB] Created Blog Post: ${title}`);

        return NextResponse.json({ success: true, post: newPost });
    } catch (error) {
        console.error("Error creating blog post:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
