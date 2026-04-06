import { describe, it, expect, beforeEach } from 'vitest';
import { AgentRegistry } from '../src/registry/AgentRegistry';
import { AgentRouter } from '../src/router/AgentRouter';
import { ContextManager } from '../src/context/ContextManager';
import { Orchestrator } from '../src/orchestrator/Orchestrator';
import { createTemplateHandler } from '../src/handlers/defaultHandlers';
import { KAI_CONFIG, NOBU_HOST_CONFIG } from '../demo/agentConfigs';

describe('Orchestrator', () => {
  let registry: AgentRegistry;
  let router: AgentRouter;
  let contextManager: ContextManager;
  let orchestrator: Orchestrator;

  beforeEach(() => {
    registry = new AgentRegistry();
    router = new AgentRouter();
    contextManager = new ContextManager();
    orchestrator = new Orchestrator(registry, router, contextManager);

    registry.register(KAI_CONFIG);
    registry.register(NOBU_HOST_CONFIG);

    router.addRule({ domain: 'checkin', agent_id: 'kai', priority: 1 });
    router.addRule({ domain: 'dining', agent_id: 'nobu-host', priority: 1 });

    orchestrator.registerHandler('kai', createTemplateHandler('Kai'));
    orchestrator.registerHandler('nobu-host', createTemplateHandler('Nobu Host'));
  });

  it('should process interaction and return response', async () => {
    const response = await orchestrator.process({
      guest_id: 'guest1',
      message: 'Hi, just checked in',
      channel: 'chat',
    });

    expect(response.guest_id).toBe('guest1');
    expect(response.response).toBeTruthy();
  });

  it('should route to dining agent on dining intent', async () => {
    const response = await orchestrator.process({
      guest_id: 'guest1',
      message: "What's good for dinner?",
      channel: 'chat',
    });

    expect(response.agent_id).toBe('nobu-host');
  });

  it('should maintain conversation history', async () => {
    await orchestrator.process({
      guest_id: 'guest1',
      message: 'Hello',
      channel: 'chat',
    });

    const history = orchestrator.getConversationHistory('guest1');
    expect(history.length).toBeGreaterThan(0);
  });

  it('should return logs', async () => {
    await orchestrator.process({
      guest_id: 'guest1',
      message: 'Hello',
      channel: 'chat',
    });

    const logs = orchestrator.getLogs();
    expect(logs.length).toBeGreaterThan(0);
  });

  it('should clear logs', async () => {
    await orchestrator.process({
      guest_id: 'guest1',
      message: 'Hello',
      channel: 'chat',
    });

    orchestrator.clearLogs();
    expect(orchestrator.getLogs()).toHaveLength(0);
  });
});
