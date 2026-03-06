import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    // We only run this middleware on paths starting with /admin
    if (request.nextUrl.pathname.startsWith('/admin')) {

        // Allow access to the login page itself
        if (request.nextUrl.pathname === '/admin/login') {
            return NextResponse.next();
        }

        // Check for our secure session cookie
        const authCookie = request.cookies.get('ghost_admin_session')?.value;

        // If the cookie is not present or not 'true', intercept and redirect to login
        if (authCookie !== 'true') {
            const loginUrl = new URL('/admin/login', request.url);
            return NextResponse.redirect(loginUrl);
        }
    }

    return NextResponse.next();
}

// Ensure the middleware ONLY runs for the admin routes to prevent slowing down the main app
export const config = {
    matcher: '/admin/:path*',
}
