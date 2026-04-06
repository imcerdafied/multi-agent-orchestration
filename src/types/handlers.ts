import { ConversationContext } from './context';
import { AgentConfig } from './agent';

export type AgentHandler = (
  context: ConversationContext,
  agentConfig: AgentConfig,
  message: string
) => Promise<string>;
