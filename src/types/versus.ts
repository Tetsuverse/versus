export type BracketFormat =
  | 'single_elimination'
  | 'double_elimination'
  | 'swiss_top_cut'
  | 'round_robin'
  | 'battle_royale_points';

export type TournamentStatus =
  | 'draft'
  | 'scheduled'
  | 'registration_open'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type StaffRole = 'organizer' | 'referee' | 'caster';

export interface RuleFieldSchema {
  key: string;
  label: string;
  type: 'select' | 'number' | 'boolean' | 'text';
  options?: string[];
  min?: number;
  max?: number;
}

export interface VersusGame {
  id: string;
  slug: string;
  name: string;
  category_label: string;
  default_bracket: BracketFormat;
  required_provider: string;
  rule_schema: RuleFieldSchema[];
  official_preset: Record<string, string | number | boolean>;
  cover_url?: string;
}

export interface Tournament {
  id: string;
  organizer_id: string;
  game_id: string;
  title: string;
  description: string;
  custom_rules_text?: string;
  rules_config: Record<string, string | number | boolean>;
  bracket_format: BracketFormat;
  status: TournamentStatus;
  max_participants: number;
  entry_fee_cents: number;
  base_prize_cents: number;
  crowdfunded_prize_cents: number;
  allow_crowdfunding: boolean;
  platform_fee_percent: number;
  prize_description: string;
  stream_url?: string;
  registration_opens_at: string;
  registration_closes_at: string;
  starts_at: string;
  created_at: string;
  game?: VersusGame;
}
