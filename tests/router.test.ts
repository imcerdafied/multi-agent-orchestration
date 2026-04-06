import { describe, it, expect } from 'vitest';
import { AgentRouter } from '../src/router/AgentRouter';
import { KeywordIntentClassifier } from '../src/router/defaultClassifier';
import { AgentRegistry } from '../src/registry/AgentRegistry';
import { KAI_CONFIG, NOBU_HOST_CONFIG } from '../demo/agentConfigs';

describe('AgentRouter', () => {
  it('should classify dining intent', () => {
    const classifier = new KeywordIntentClassifier();
    const intents = classifier.classify("What's good for dinner?");
    expect(intents.some(i => i.domain === 'dining')).toBe(true);
  });

  it('should classify spa intent', () => {
    const classifier = new KeywordIntentClassifier();
    const intents = classifier.classify('I want a massage');
    expect(intents.some(i => i.domain === 'spa')).toBe(true);
  });

  it('should route to correct agent based on domain', () => {
    const registry = new AgentRegistry();
    registry.register(KAI_CONFIG);
    registry.register(NOBU_HOST_CONFIG);

    const router = new AgentRouter();
    router.addRule({ domain: 'checkin', agent_id: 'kai', priority: 1 });
    router.addRule({ domain: 'dining', agent_id: 'nobu-host', priority: 1 });

    const decision = router.route(
      {
        guest_id: 'guest1',
        message: 'Can I make a dinner reservation?',
        channel: 'chat',
        timestamp: Date.now(),
      },
      registry
    );

    expect(decision.selected_agent_id).toBe('nobu-host');
    expect(decision.confidence).toBeGreaterThan(0);
  });

  it('should use default agent on no match', () => {
    const registry = new AgentRegistry();
    registry.register(KAI_CONFIG);

    const router = new AgentRouter();
    router.addRule({ domain: 'dining', agent_id: 'kai', priority: 1 });

    const decision = router.route(
      {
        guest_id: 'guest1',
        message: 'xyzabc random text',
        channel: 'chat',
        timestamp: Date.now(),
      },
      registry
    );

    expect(decision.fallback).toBe(true);
  });

  it('should set custom classifier', () => {
    const customClassifier = {
      classify: () => [{ domain: 'custom', confidence: 0.9, keywords: ['test'] }],
    };

    const router = new AgentRouter();
    router.setClassifier(customClassifier);
    const registry = new AgentRegistry();
    registry.register(KAI_CONFIG);
    router.addRule({ domain: 'custom', agent_id: 'kai', priority: 1 });

    const decision = router.route(
      {
        guest_id: 'guest1',
        message: 'any message',
        channel: 'chat',
        timestamp: Date.now(),
      },
      registry
    );

    expect(decision.selected_agent_id).toBe('kai');
  });
});
