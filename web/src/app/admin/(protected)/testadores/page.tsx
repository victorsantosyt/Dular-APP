import { requireAdminSession } from '@/lib/adminSession';
import { AdminPage } from '@/components/admin-ui/AdminPage';
import TestadoresPainel from './TestadoresPainel';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const revalidate=0;
export default async function TestadoresPage(){
  await requireAdminSession();
  return <AdminPage title="Testadores" subtitle="Acompanhe o recrutamento do Dular e prepare a lista de participantes do teste fechado."><TestadoresPainel/></AdminPage>;
}
