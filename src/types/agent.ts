export interface PersonaConfig {
  system_prompt: string;
  tone: 'formal' | 'casual' | 'warm' | 'playful';
  name_display: string;
  greeting_template: string;
  farewell_template: string;
}

export type ConstraintType = 'topic_boundary' | 'action_limit' | 'time_limit' | 'spending_limit';

export interface Constraint {
  type: ConstraintType;
  config: Record<string, unknown>;
}

export type EscalationTrigger =
  | 'out_of_domain'
  | 'sentiment_negative'
  | 'explicit_request'
  | 'confidence_low'
  | 'spending_threshold';

export interface EscalationRule {
  trigger: EscalationTrigger;
  target: 'agent' | 'human';
  target_id?: string;
  message_template?: string;
}

export interface AgentConfig {
  id: string;
  name: string;
  persona: PersonaConfig;
  capabilities: string[];
  knowledge_domains: string[];
  constraints: Constraint[];
  escalation_rules: EscalationRule[];
  active: boolean;
}
