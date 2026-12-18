import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Berjalan sebelum halaman Dapur Admin dibuka:
// 1. memperbarui sesi login (cookie) jika hampir kedaluwarsa;
// 2. mengarahkan ke halaman Masuk jika belum masuk.
// Pengecekan peran admin dilakukan di halaman (lib/admin.ts) dan di database (RLS).
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (items) => {
        for (const { name, value } of items) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of items) response.cookies.set(name, value, options);
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    const signIn = new URL("/masuk", request.url);
    signIn.searchParams.set("ke", request.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
