import { ConversationContext } from '../types/context';
import { AgentConfig } from '../types/agent';
import { AgentHandler } from '../types/handlers';

export const createTemplateHandler = (_agentName: string): AgentHandler => {
  return async (_context: ConversationContext, agentConfig: AgentConfig, _message: string) => {
    const persona = agentConfig.persona;
    const templates: Record<string, string> = {
      kai: `[${persona.name_display}] Thanks for reaching out! I'm happy to help. Based on what you've told me, here's what I suggest: ...`,
      'nobu-host': `[${persona.name_display}] Excellent question! For dinner tonight, I'd recommend our signature menu. We have: ...`,
      lani: `[${persona.name_display}] That sounds fun! We have so many options for you. You might enjoy: ...`,
      serene: `[${persona.name_display}] I'm so glad you're thinking about wellness. We have several treatments perfect for you: ...`,
    };

    const key = agentConfig.id.toLowerCase();
    return templates[key] || `[${persona.name_display}] How can I assist you?`;
  };
};
