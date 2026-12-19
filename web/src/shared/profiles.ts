// Contrato de apresentação do consumidor, sem dependências de plataforma.
// O papel da conta e as permissões continuam sendo validados pela API.
export const profiles = [
  { role: "EMPREGADOR", label: "Empregador" },
  { role: "DIARISTA", label: "Diarista" },
  { role: "MONTADOR", label: "Montador" },
] as const;

export type ProfileRole = (typeof profiles)[number]["role"];
export type Gender = "FEMININO" | "MASCULINO" | null | undefined;

export function profileVariant(role: ProfileRole, gender?: Gender) {
  if (role === "EMPREGADOR") return "employer";
  if (gender === "FEMININO") return "female";
  if (gender === "MASCULINO") return "male";
  return "neutral";
}
