export { default } from "next-auth/middleware"

export const config = {
  matcher: [
    // Exclude static assets and Next internals to prevent 404s in dev/prod
    "/((?!auth|api|_next/static|_next/image|favicon.ico|manifest.json|robots.txt|sw.js|icons/).*)",
  ],
}
