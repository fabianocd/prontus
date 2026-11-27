import { getSupabasePublicEnv } from "@/lib/supabase/env";

/**
 * Chamada uma vez por dia pelo Cron da Vercel (vercel.json) para o projeto
 * do Supabase (plano gratuito) não ser pausado por falta de atividade.
 *
 * Faz uma consulta leve com a chave pública e sem sessão. O papel `anon` não
 * tem permissão nas tabelas, então o próprio Postgres responde "permission
 * denied" (4xx): a consulta chegou ao banco e conta como atividade, sem abrir
 * nenhum acesso novo. Só 5xx ou falha de rede indicam problema.
 */
export async function GET() {
  const { url, key } = getSupabasePublicEnv();

  let reached = false;
  try {
    const res = await fetch(`${url}/rest/v1/profiles?select=user_id&limit=1`, {
      headers: { apikey: key },
      cache: "no-store",
    });
    reached = res.status < 500;
  } catch {
    reached = false;
  }

  return Response.json(
    { ok: reached },
    { status: reached ? 200 : 502, headers: { "Cache-Control": "no-store" } },
  );
}
