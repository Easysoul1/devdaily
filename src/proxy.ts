import { auth } from "@/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  if (!req.auth) {
    const url = new URL("/login", req.url)
    url.searchParams.set("callbackUrl", req.url)
    return NextResponse.redirect(url)
  }
})

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/lesson/:path*",
    "/progress/:path*",
    "/knowledge-graph/:path*",
    "/trending/:path*",
    "/settings/:path*",
  ],
}
