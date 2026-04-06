export type ConversationRole = 'guest' | 'agent';

export interface ConversationTurn {
  agent_id: string;
  role: ConversationRole;
  message: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface BehavioralContext {
  current_zone?: string;
  top_zones_by_dwell?: Array<{ zone: string; dwell_minutes: number }>;
  recent_activity?: string;
  inferred_preferences?: string[];
  segment?: string;
}

export interface ConversationContext {
  guest_id: string;
  history: ConversationTurn[];
  active_agent_id: string;
  previous_agents: string[];
  behavioral_context?: BehavioralContext;
  session_start: number;
  last_interaction: number;
}

export interface Handoff {
  from_agent_id: string;
  to_agent_id: string;
  reason: string;
  context_summary: string;
  timestamp: number;
}
