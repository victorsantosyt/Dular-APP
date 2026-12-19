import { conferirBancoDoAmbiente } from "@/lib/ambientePreview";

export function retornoMobileDular(): string {
  const env = process.env.VERCEL_ENV;
  const branch = process.env.VERCEL_GIT_COMMIT_REF;
  if (env === "production" && branch === "main") {
    conferirBancoDoAmbiente();
    return "dular://auth/callback";
  }
  if (env !== "preview" || branch !== "feat/google-play-backend-359") {
    throw new Error("Ambiente ou branch sem autorização para login mobile");
  }
  conferirBancoDoAmbiente();
  // Compatibilidade com o Android distribuído pelo teste interno do Play.
  // O app instalado registra dular:// e não recebe o callback de homologação
  // com o outro scheme. O ambiente, branch e banco continuam validados acima.
  // O PWA usa o retorno HTTPS independente e não passa por esta função.
  return "dular://auth/callback";
}
