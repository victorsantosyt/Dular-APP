import { makeTestadoresHandlers } from '@/lib/adminTestadoresHandlers';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const revalidate=0;
const handlers=makeTestadoresHandlers();
export const GET=handlers.GET;
export const PATCH=handlers.PATCH;
