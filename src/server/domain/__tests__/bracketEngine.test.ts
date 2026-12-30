import { describe, it, expect } from 'vitest';
import { generateInitialMatches, calculatePlatformSplit } from '../../bracketEngine';

describe('Tetsu VERSUS — Bracket & Split Engine', () => {
  it('deve gerar 2 confrontos e 1 BYE automático para 3 jogadores em eliminação dupla', () => {
    const matches = generateInitialMatches(['p1', 'p2', 'p3'], 'double_elimination');

    expect(matches).toHaveLength(2);
    expect(matches[0]).toMatchObject({
      round_number: 1,
      bracket_side: 'winners',
      player1_id: 'p1',
      player2_id: null,
      status: 'completed',
      winner_id: 'p1',
    });
    expect(matches[1]).toMatchObject({
      player1_id: 'p2',
      player2_id: 'p3',
      status: 'pending',
    });
  });

  it('deve gerar um lobby único de pontuação para Battle Royale', () => {
    const matches = generateInitialMatches(['p1', 'p2', 'p3', 'p4'], 'battle_royale_points');
    expect(matches).toHaveLength(1);
    expect(matches[0].bracket_side).toBe('lobby');
  });

  it('deve calcular corretamente o Split financeiro da Tetsuverse (15%)', () => {
    const split = calculatePlatformSplit(2000, 15); // R$ 20,00 com 15% de taxa
    expect(split.platformFeeCents).toBe(300); // R$ 3,00 Tetsuverse
    expect(split.netPrizeOrOrganizerCents).toBe(1700); // R$ 17,00 Prêmio/Organizador
  });
});
