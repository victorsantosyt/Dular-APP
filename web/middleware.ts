import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Lido em RUNTIME (não no import): o throw no topo do módulo derrubava o
// `next build` quando a env não estava presente no ambiente de build.
let jwtSecretBytes: Uint8Array | null = null;
function getJwtSecretBytes(): Uint8Array {
  if (!jwtSecretBytes) {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET env var is required");
    }
    jwtSecretBytes = new TextEncoder().encode(secret);
  }
  return jwtSecretBytes;
}

function redirectToLogin(req: NextRequest) {
  // Alvo = login do PAINEL (/admin/login), não o login do app (/login). Já está
  // na allowlist do próprio middleware (startsWith("/admin/login") → next()),
  // então não há loop de redirect.
  const response = NextResponse.redirect(new URL("/admin/login", req.url));
  response.cookies.delete("dular_token");
  return response;
}

function isMobileOAuthHandoff(req: NextRequest): boolean {
  const { pathname, searchParams } = req.nextUrl;
  if (searchParams.get("platform") !== "mobile") return false;

  return (
    pathname === "/onboarding" ||
    /^\/auth\/callback\/(cliente|empregador|diarista|montador)$/.test(pathname) ||
    /^\/login\/(cliente|empregador|diarista|montador)$/.test(pathname)
  );
}

// V1 sai só por mobile (TestFlight) + admin web. O app web consumidor
// (raiz, /login/[role], /cliente, /diarista, /montador, /billing, /servicos,
// /onboarding, /escolher-perfil, /auth) continua no repo, só não fica
// público agora — qualquer rota fora de /admin e /api cai no login do painel.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // A sessão do PWA é validada no handler. Nenhuma rota do painel muda.
  if (
    (pathname === "/pwa" || pathname === "/pwa/inicio") &&
    (req.method === "GET" || req.method === "HEAD" ||
      (pathname === "/pwa/inicio" && req.method === "POST" &&
        req.headers.get("origin") === "https://dular-git-feat-google-play-backend-359-victorsantosyts-projects.vercel.app" &&
        ["favorite", "service"].includes(req.headers.get("x-dular-action") ?? "") && req.headers.get("content-type") === "application/json")) &&
    process.env.VERCEL_ENV === "preview" &&
    process.env.VERCEL_GIT_COMMIT_REF === "feat/google-play-backend-359" &&
    req.headers.get("host") === "dular-git-feat-google-play-backend-359-victorsantosyts-projects.vercel.app"
  ) {
    return NextResponse.next();
  }

  // Assets estáticos servidos direto de /public (ex.: /brand/dular-login.png
  // usado na própria tela de login do admin) — nunca gatear, senão a página
  // de login fica sem os próprios recursos.
  const isStaticAsset = pathname.startsWith("/_next") || /\.[a-zA-Z0-9]+$/.test(pathname);
  if (isStaticAsset) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  // O OAuth mobile precisa concluir o handoff no browser antes de voltar pelo
  // deep link. A exceção é deliberadamente fechada aos caminhos e papéis
  // conhecidos; `platform=mobile` sozinho nunca libera uma rota arbitrária.
  if (isMobileOAuthHandoff(req)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin/login")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get("dular_token")?.value;
    if (!token) {
      return redirectToLogin(req);
    }

    // O PAPEL é conferido aqui, e não só nos layouts.
    //
    // Antes, o middleware validava apenas a ASSINATURA do token: qualquer JWT
    // válido — inclusive o de um usuário comum vindo do app — passava por
    // aqui, e o que barrava era cada layout chamando `requireAdminSession`.
    // Isso é opt-in: um grupo de rotas novo sob /admin que esquecesse o
    // helper nasceria aberto. (`admin/layout.tsx` é neutro de propósito, e
    // `design-system/layout.tsx` já repetia a checagem à mão em vez de usar
    // o helper — o padrão não estava sendo seguido nem hoje.)
    //
    // Aqui vale para tudo sob /admin, inclusive o que ainda não existe.
    // Os layouts continuam checando: esta é a primeira linha, não a única.
    try {
      const { payload } = await jwtVerify(token, getJwtSecretBytes());
      if (payload.role !== "ADMIN") {
        return redirectToLogin(req);
      }
    } catch {
      return redirectToLogin(req);
    }

    return NextResponse.next();
  }

  // Fora de /admin e /api: app web consumidor, desativado pro launch v1.
  return NextResponse.redirect(new URL("/admin/login", req.url));
}

export const config = {
  matcher: ["/:path*"],
};
