export interface OrchestrationRequest {
  guest_id: string;
  message: string;
  channel: string;
  metadata?: Record<string, unknown>;
}

export interface OrchestrationResponse {
  guest_id: string;
  agent_id: string;
  agent_name: string;
  response: string;
  handoff?: import('./context').Handoff;
  suggestions?: string[];
  confidence: number;
  processing_time_ms: number;
}

export interface OrchestrationLog {
  request: OrchestrationRequest;
  routing_decision: import('./routing').RoutingDecision;
  response: OrchestrationResponse;
  context_snapshot: import('./context').ConversationContext;
  timestamp: number;
}
