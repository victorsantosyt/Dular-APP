import { retornoMobileDular } from "@/lib/retornoMobileDular";
import { auth } from "@/lib/auth-oauth";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import { NextResponse } from "next/server";

// Gera um JWT próprio (mesmo formato de /api/auth/login) a partir da session NextAuth
// e redireciona o mobile via deep link dular://auth/callback?token=JWT&role=ROLE
export async function GET(request: Request) {
  const destino = retornoMobileDular();
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.redirect(destino + "?error=unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    // `status` entra na consulta que já existia: nenhuma ida a mais ao banco.
    select: { id: true, role: true, nome: true, cpf: true, telefone: true, status: true },
  });

  // Esta rota é a porta de reentrada: ela EMITE um JWT de 7 dias a partir da
  // sessão OAuth. Sem esta checagem, uma conta bloqueada ou excluída que
  // ainda consegue logar no Google recebia token novo em folha, e o bloqueio
  // durava só até a pessoa tocar em "entrar" de novo.
  //
  // Compara com "ATIVO" literal: usuário sumido, status nulo ou valor futuro
  // não emitem token.
  if (!user || user.status !== "ATIVO") {
    const motivo = user?.status === "REMOVIDO" ? "conta_removida" : "conta_bloqueada";
    return NextResponse.redirect(`${destino}?error=${motivo}`);
  }

  if (!user?.role) {
    return NextResponse.redirect(destino + "?error=no_role");
  }

  if (user.role !== "EMPREGADOR" && user.role !== "DIARISTA" && user.role !== "MONTADOR") {
    return NextResponse.redirect(destino + "?error=perfil_nao_permitido");
  }

  if (!user.cpf || !user.telefone) {
    const onboardingUrl = new URL("/onboarding?platform=mobile", request.url);
    return NextResponse.redirect(onboardingUrl.toString());
  }

  const token = signToken({
    userId: user.id,
    role: user.role,
  });

  const deepLink = `${destino}?token=${encodeURIComponent(token)}&role=${user.role}`;
  return NextResponse.redirect(deepLink);
}
