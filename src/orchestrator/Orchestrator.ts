import { OrchestrationRequest, OrchestrationResponse, OrchestrationLog } from '../types/orchestration';
import { ConversationTurn } from '../types/context';
import { AgentHandler } from '../types/handlers';
import { AgentConfig } from '../types/agent';
import { AgentRegistry } from '../registry/AgentRegistry';
import { AgentRouter } from '../router/AgentRouter';
import { ContextManager } from '../context/ContextManager';
import { EscalationRule } from '../types/agent';

export class Orchestrator {
  private handlers: Map<string, AgentHandler> = new Map();
  private logs: OrchestrationLog[] = [];
  private escalationEnabled: boolean = true;

  constructor(
    private registry: AgentRegistry,
    private router: AgentRouter,
    private contextManager: ContextManager
  ) {}

  registerHandler(agent_id: string, handler: AgentHandler): void {
    this.handlers.set(agent_id, handler);
  }

  async process(request: OrchestrationRequest): Promise<OrchestrationResponse> {
    const startTime = Date.now();
    const context = this.contextManager.getContext(request.guest_id);

    const routingDecision = this.router.route(
      {
        guest_id: request.guest_id,
        message: request.message,
        context,
        channel: request.channel,
        timestamp: Date.now(),
      },
      this.registry
    );

    const agent = this.registry.get(routingDecision.selected_agent_id);
    if (!agent) {
      throw new Error(`Agent ${routingDecision.selected_agent_id} not found`);
    }

    const handler = this.handlers.get(agent.id);
    if (!handler) {
      throw new Error(`No handler registered for agent ${agent.id}`);
    }

    const agentResponse = await handler(context, agent, request.message);

    this.contextManager.addTurn(request.guest_id, {
      agent_id: agent.id,
      role: 'guest',
      message: request.message,
      timestamp: Date.now(),
    });

    this.contextManager.addTurn(request.guest_id, {
      agent_id: agent.id,
      role: 'agent',
      message: agentResponse,
      timestamp: Date.now(),
    });

    let handoff = undefined;
    if (this.escalationEnabled) {
      const escalation = this.checkEscalation(agentResponse, agent);
      if (escalation) {
        const targetAgentId = escalation.target_id || this.registry.getActive()[0]?.id;
        if (targetAgentId) {
          handoff = this.contextManager.handoff(
            request.guest_id,
            agent.id,
            targetAgentId,
            escalation.message_template || 'Escalated'
          );
        }
      }
    }

    const response: OrchestrationResponse = {
      guest_id: request.guest_id,
      agent_id: agent.id,
      agent_name: agent.name,
      response: agentResponse,
      handoff,
      confidence: routingDecision.confidence,
      processing_time_ms: Date.now() - startTime,
    };

    const log: OrchestrationLog = {
      request,
      routing_decision: routingDecision,
      response,
      context_snapshot: this.contextManager.getContext(request.guest_id),
      timestamp: Date.now(),
    };

    this.logs.push(log);
    return response;
  }

  private checkEscalation(_response: string, _agent: AgentConfig): EscalationRule | null {
    return null;
  }

  getConversationHistory(guest_id: string) {
    return this.contextManager.getContext(guest_id).history;
  }

  async forceHandoff(guest_id: string, target_agent_id: string, reason: string): Promise<void> {
    const context = this.contextManager.getContext(guest_id);
    this.contextManager.handoff(guest_id, context.active_agent_id, target_agent_id, reason);
  }

  getLogs(): OrchestrationLog[] {
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
  }

  setEscalationEnabled(enabled: boolean): void {
    this.escalationEnabled = enabled;
  }
}
