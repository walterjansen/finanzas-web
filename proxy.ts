import { NextResponse, type NextRequest } from "next/server";

// Pide una contraseña simple antes de mostrar la web.
// La contraseña se configura en Vercel, en la variable SITE_PASSWORD.
// El usuario puede ser cualquier cosa; solo se revisa la contraseña.
export function proxy(request: NextRequest) {
  const clave = process.env.SITE_PASSWORD;
  if (!clave) return NextResponse.next();

  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Basic ")) {
    const decodificado = atob(auth.slice(6));
    const recibida = decodificado.slice(decodificado.indexOf(":") + 1);
    if (recibida === clave) return NextResponse.next();
  }

  return new NextResponse("Se necesita contraseña", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Mercados", charset="UTF-8"' },
  });
}

export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico).*)",
};
