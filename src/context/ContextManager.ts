import { ConversationContext, ConversationTurn, BehavioralContext, Handoff } from '../types/context';

export class ContextManager {
  private contexts: Map<string, ConversationContext> = new Map();

  getContext(guest_id: string): ConversationContext {
    if (!this.contexts.has(guest_id)) {
      this.contexts.set(guest_id, {
        guest_id,
        history: [],
        active_agent_id: '',
        previous_agents: [],
        session_start: Date.now(),
        last_interaction: Date.now(),
      });
    }
    return this.contexts.get(guest_id)!;
  }

  addTurn(guest_id: string, turn: ConversationTurn): void {
    const context = this.getContext(guest_id);
    context.history.push(turn);
    context.active_agent_id = turn.agent_id;
    context.last_interaction = turn.timestamp;
  }

  handoff(guest_id: string, from_agent_id: string, to_agent_id: string, reason: string): Handoff {
    const context = this.getContext(guest_id);
    const handoff: Handoff = {
      from_agent_id,
      to_agent_id,
      reason,
      context_summary: this.summarize(guest_id),
      timestamp: Date.now(),
    };

    if (!context.previous_agents.includes(from_agent_id) && context.active_agent_id !== from_agent_id) {
      context.previous_agents.push(from_agent_id);
    }
    context.active_agent_id = to_agent_id;
    context.last_interaction = Date.now();

    return handoff;
  }

  injectBehavioral(guest_id: string, behavioral: BehavioralContext): void {
    const context = this.getContext(guest_id);
    context.behavioral_context = behavioral;
  }

  summarize(guest_id: string): string {
    const context = this.getContext(guest_id);
    const turnCount = context.history.length;
    const lastMessage = context.history[context.history.length - 1];
    const lastTopic = lastMessage ? `Last topic: ${lastMessage.message.substring(0, 50)}` : 'No history';
    return `${turnCount} turns. ${lastTopic}`;
  }

  clearContext(guest_id: string): void {
    this.contexts.delete(guest_id);
  }

  getAllContexts(): ConversationContext[] {
    return Array.from(this.contexts.values());
  }
}
