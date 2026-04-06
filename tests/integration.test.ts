import { describe, it, expect } from 'vitest';
import { AgentRegistry } from '../src/registry/AgentRegistry';
import { AgentRouter } from '../src/router/AgentRouter';
import { ContextManager } from '../src/context/ContextManager';
import { Orchestrator } from '../src/orchestrator/Orchestrator';
import { createTemplateHandler } from '../src/handlers/defaultHandlers';
import { KAI_CONFIG, NOBU_HOST_CONFIG, LANI_CONFIG, SERENE_CONFIG } from '../demo/agentConfigs';

describe('Integration: Multi-Guest Concurrency', () => {
  it('should handle multiple concurrent guests', async () => {
    const registry = new AgentRegistry();
    const router = new AgentRouter();
    const contextManager = new ContextManager();
    const orchestrator = new Orchestrator(registry, router, contextManager);

    for (const config of [KAI_CONFIG, NOBU_HOST_CONFIG, LANI_CONFIG, SERENE_CONFIG]) {
      registry.register(config);
      orchestrator.registerHandler(config.id, createTemplateHandler(config.name));
    }

    router.addRule({ domain: 'checkin', agent_id: 'kai', priority: 1 });
    router.addRule({ domain: 'dining', agent_id: 'nobu-host', priority: 1 });
    router.addRule({ domain: 'activity', agent_id: 'lani', priority: 1 });
    router.addRule({ domain: 'spa', agent_id: 'serene', priority: 1 });

    const guestIds = ['guest1', 'guest2', 'guest3'];
    const messages = [
      'Just checked in, what should I do?',
      "What's good for dinner?",
      'Tell me about spa treatments',
    ];

    const responses = await Promise.all(
      guestIds.map((id, i) =>
        orchestrator.process({
          guest_id: id,
          message: messages[i],
          channel: 'chat',
        })
      )
    );

    expect(responses).toHaveLength(3);
    expect(responses[1].agent_id).toBe('nobu-host');
    expect(responses[2].agent_id).toBe('serene');

    const contexts = contextManager.getAllContexts();
    expect(contexts).toHaveLength(3);
  });

  it('should isolate context between guests', async () => {
    const manager = new ContextManager();

    manager.addTurn('guest1', {
      agent_id: 'kai',
      role: 'guest',
      message: 'Hello guest1',
      timestamp: Date.now(),
    });

    manager.addTurn('guest2', {
      agent_id: 'serene',
      role: 'guest',
      message: 'Hello guest2',
      timestamp: Date.now(),
    });

    const ctx1 = manager.getContext('guest1');
    const ctx2 = manager.getContext('guest2');

    expect(ctx1.active_agent_id).toBe('kai');
    expect(ctx2.active_agent_id).toBe('serene');
    expect(ctx1.history[0].message).not.toBe(ctx2.history[0].message);
  });
});
