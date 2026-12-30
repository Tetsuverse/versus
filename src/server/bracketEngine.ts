import type { BracketFormat } from '@/types/versus';

export interface GeneratedMatch {
  round_number: number;
  bracket_side: 'winners' | 'losers' | 'swiss' | 'lobby';
  match_order: number;
  player1_id: string | null;
  player2_id: string | null;
  status: 'pending' | 'completed';
  winner_id?: string | null;
}

/**
 * Gera os confrontos da Rodada 1 de acordo com o formato escolhido no torneio.
 * Se o número de inscritos não for potência de 2 em chaves eliminatórias, cria BYEs automáticos.
 */
export function generateInitialMatches(
  playerIds: string[],
  format: BracketFormat
): GeneratedMatch[] {
  if (playerIds.length < 2) {
    throw new Error('São necessários pelo menos 2 jogadores inscritos para gerar o chaveamento.');
  }

  // Battle Royale: todos os jogadores competem no mesmo lobby por pontuação de quedas
  if (format === 'battle_royale_points') {
    return [
      {
        round_number: 1,
        bracket_side: 'lobby',
        match_order: 1,
        player1_id: null,
        player2_id: null,
        status: 'pending',
      },
    ];
  }

  // Para formatos 1v1 (Eliminação Simples, Dupla, Suíço ou Round Robin)
  const totalSlots =
    format === 'swiss_top_cut' || format === 'round_robin'
      ? playerIds.length % 2 === 0
        ? playerIds.length
        : playerIds.length + 1
      : Math.pow(2, Math.ceil(Math.log2(playerIds.length)));

  const paddedPlayers: (string | null)[] = [...playerIds];
  while (paddedPlayers.length < totalSlots) {
    paddedPlayers.push(null); // BYE
  }

  const matches: GeneratedMatch[] = [];
  const bracketSide = format === 'swiss_top_cut' ? 'swiss' : 'winners';

  for (let i = 0; i < totalSlots / 2; i++) {
    const p1 = paddedPlayers[i];
    const p2 = paddedPlayers[totalSlots - 1 - i];
    const isBye = p1 !== null && p2 === null;

    matches.push({
      round_number: 1,
      bracket_side: bracketSide,
      match_order: i + 1,
      player1_id: p1,
      player2_id: p2,
      status: isBye ? 'completed' : 'pending',
      winner_id: isBye ? p1 : null,
    });
  }

  return matches;
}

/**
 * Calcula o Split financeiro da Tetsuverse sobre inscrições ou doações para o prêmio.
 */
export function calculatePlatformSplit(grossAmountCents: number, feePercent: number) {
  const platformFeeCents = Math.round((grossAmountCents * feePercent) / 100);
  const netPrizeOrOrganizerCents = grossAmountCents - platformFeeCents;
  return {
    grossAmountCents,
    platformFeeCents,
    netPrizeOrOrganizerCents,
  };
}
