export interface Intent {
  domain: string;
  confidence: number;
  keywords: string[];
}

export interface InteractionRequest {
  guest_id: string;
  message: string;
  context?: import('./context').ConversationContext;
  channel: string;
  timestamp: number;
}

export interface RoutingDecision {
  selected_agent_id: string;
  confidence: number;
  reasoning: string[];
  alternatives: Array<{ agent_id: string; confidence: number }>;
  fallback: boolean;
}

export interface RoutingRule {
  domain: string;
  agent_id: string;
  priority: number;
  conditions?: Condition[];
}

export interface Condition {
  field: string;
  operator: 'equals' | 'contains' | 'startsWith' | 'in';
  value: unknown;
}

export interface IntentClassifier {
  classify(message: string, context?: import('./context').ConversationContext): Intent[];
}
