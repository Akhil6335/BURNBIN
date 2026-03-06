import { NextResponse } from "next/server";
import { blogStore } from "@/lib/blogStore";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const p = await params;
    const idOrSlug = p.id;

    // Attempt to fetch by ID or Slug
    let post = blogStore.get(idOrSlug);

    if (!post) {
        post = Array.from(blogStore.values()).find(post => post.slug === idOrSlug);
    }

    if (!post) {
        return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json(post);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const p = await params;
    const id = p.id;

    const post = blogStore.get(id);
    if (!post) {
        return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    try {
        const body = await request.json();
        const updatedPost = { ...post, ...body };
        blogStore.set(id, updatedPost);
        console.log(`[DB] Updated Blog Post: ${id}`);

        return NextResponse.json({ success: true, post: updatedPost });
    } catch (e) {
        return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const p = await params;
    const id = p.id;

    const post = blogStore.get(id);
    if (!post) {
        return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    blogStore.delete(id);
    console.log(`[DB] Deleted Blog Post: ${id}`);

    return NextResponse.json({ success: true });
}
