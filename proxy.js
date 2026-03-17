import { withAuth } from "next-auth/middleware";

export default function middleware(req) {
  return withAuth({
    pages: {
      signIn: "/login",
    },
  })(req);
}

export const config = {
  matcher: ["/dashboard/:path*", "/create-post/:path*", "/profile/:path*"],
};