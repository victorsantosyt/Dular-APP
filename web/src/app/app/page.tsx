import { LogoBrand } from "@/components/ui/LogoBrand";
import { profiles } from "@/shared/profiles";
import styles from "./shell.module.css";

export default function AppPage() {
  return (
    <main className={styles.welcome}>
      <LogoBrand variant="small" priority />
      <div className={styles.status}>Teste fechado</div>
      <h1>Dular no navegador</h1>
      <p>
        Estamos preparando o acesso pelo navegador. Por enquanto, continue
        usando o aplicativo Android para acompanhar seus serviços.
      </p>
      <ul aria-label="Perfis do Dular">
        {profiles.map(({ role, label }) => <li key={role}>{label}</li>)}
      </ul>
    </main>
  );
}
