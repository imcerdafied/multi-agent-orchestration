import { describe, it, expect } from 'vitest';
import { ContextManager } from '../src/context/ContextManager';
import { GUEST_BEHAVIORAL_CONTEXT } from '../demo/behavioralData';

describe('ContextManager', () => {
  it('should create context on first access', () => {
    const manager = new ContextManager();
    const context = manager.getContext('guest1');
    expect(context.guest_id).toBe('guest1');
    expect(context.history).toHaveLength(0);
  });

  it('should add turn to history', () => {
    const manager = new ContextManager();
    manager.addTurn('guest1', {
      agent_id: 'kai',
      role: 'guest',
      message: 'Hello',
      timestamp: Date.now(),
    });
    const context = manager.getContext('guest1');
    expect(context.history).toHaveLength(1);
  });

  it('should update active agent on turn', () => {
    const manager = new ContextManager();
    manager.addTurn('guest1', {
      agent_id: 'kai',
      role: 'guest',
      message: 'Hello',
      timestamp: Date.now(),
    });
    const context = manager.getContext('guest1');
    expect(context.active_agent_id).toBe('kai');
  });

  it('should record handoff', () => {
    const manager = new ContextManager();
    const handoff = manager.handoff('guest1', 'kai', 'nobu-host', 'domain change');
    expect(handoff.from_agent_id).toBe('kai');
    expect(handoff.to_agent_id).toBe('nobu-host');
  });

  it('should inject behavioral context', () => {
    const manager = new ContextManager();
    manager.injectBehavioral('guest1', GUEST_BEHAVIORAL_CONTEXT);
    const context = manager.getContext('guest1');
    expect(context.behavioral_context).toEqual(GUEST_BEHAVIORAL_CONTEXT);
  });

  it('should summarize context', () => {
    const manager = new ContextManager();
    manager.addTurn('guest1', {
      agent_id: 'kai',
      role: 'guest',
      message: 'Hello world',
      timestamp: Date.now(),
    });
    const summary = manager.summarize('guest1');
    expect(summary).toContain('1 turns');
  });

  it('should clear context', () => {
    const manager = new ContextManager();
    manager.addTurn('guest1', {
      agent_id: 'kai',
      role: 'guest',
      message: 'Hello',
      timestamp: Date.now(),
    });
    manager.clearContext('guest1');
    const context = manager.getContext('guest1');
    expect(context.history).toHaveLength(0);
  });
});
