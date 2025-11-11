import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Vérifie si la route commence par /profil
  if (request.nextUrl.pathname.startsWith('/profil')) {
    // Récupère le token d'authentification
    const token = request.cookies.get('authToken')?.value;

    // Si pas de token, redirige vers la page d'accueil
    if (!token) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

// Configure les routes qui déclenchent le middleware
export const config = {
  matcher: '/profil/:path*'
} 