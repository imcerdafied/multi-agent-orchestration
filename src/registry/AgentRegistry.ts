import { AgentConfig } from '../types/agent';
import { validateAgentConfig } from '../validation/schemas';

export class AgentRegistry {
  private agents: Map<string, AgentConfig> = new Map();

  register(config: AgentConfig): void {
    const validation = this.validate(config);
    if (!validation.valid) {
      throw new Error(`Invalid agent config: ${validation.errors.join('; ')}`);
    }
    this.agents.set(config.id, config);
  }

  get(agent_id: string): AgentConfig | null {
    return this.agents.get(agent_id) || null;
  }

  list(): AgentConfig[] {
    return Array.from(this.agents.values());
  }

  validate(config: AgentConfig): { valid: boolean; errors: string[] } {
    const valid = validateAgentConfig(config);
    if (valid) {
      return { valid: true, errors: [] };
    }
    const errors = validateAgentConfig.errors?.map(e => e.message || 'Unknown validation error') || ['Unknown validation error'];
    return { valid: false, errors };
  }

  getActive(): AgentConfig[] {
    return this.list().filter(agent => agent.active);
  }

  count(): number {
    return this.agents.size;
  }
}
