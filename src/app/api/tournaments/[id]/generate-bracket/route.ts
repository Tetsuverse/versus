import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { generateInitialMatches } from '../../../../../server/bracketEngine';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id: tournamentId } = await context.params;
  const authHeader = req.headers.get('authorization');

  if (!authHeader) {
    return NextResponse.json({ error: 'Token de autenticação ausente.' }, { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: authHeader } } }
  );

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Sessão inválida.' }, { status: 401 });
  }

  // 1. Verifica se o torneio pertence ao organizador logado
  const { data: tournament, error: tourneyError } = await supabase
    .from('tournaments')
    .select('*')
    .eq('id', tournamentId)
    .single();

  if (tourneyError || !tournament) {
    return NextResponse.json({ error: 'Torneio não encontrado.' }, { status: 404 });
  }

  if (tournament.organizer_id !== user.id) {
    return NextResponse.json({ error: 'Apenas o dono do torneio pode gerar o chaveamento.' }, { status: 403 });
  }

  // 2. Busca jogadores com inscrição confirmada ('free' ou 'paid')
  const { data: registrations } = await supabase
    .from('tournament_registrations')
    .select('player_id')
    .eq('tournament_id', tournamentId)
    .in('payment_status', ['free', 'paid'])
    .order('registered_at', { ascending: true });

  const playerIds = (registrations ?? []).map((r) => r.player_id);

  try {
    const initialMatches = generateInitialMatches(playerIds, tournament.bracket_format);
    const payload = initialMatches.map((m) => ({
      ...m,
      tournament_id: tournamentId,
    }));

    const { error: insertError } = await supabase
      .from('tournament_matches')
      .insert(payload);

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 400 });
    }

    await supabase
      .from('tournaments')
      .update({ status: 'in_progress' })
      .eq('id', tournamentId);

    return NextResponse.json({ created: payload.length, matches: payload });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao gerar chaveamento.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
