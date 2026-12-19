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
  return "dular-homologacao://auth/callback";
}
