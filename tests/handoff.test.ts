import { describe, it, expect } from 'vitest';
import { ContextManager } from '../src/context/ContextManager';

describe('Handoff Mechanics', () => {
  it('should record explicit handoff', () => {
    const manager = new ContextManager();
    const handoff = manager.handoff('guest1', 'kai', 'serene', 'guest requested spa');

    expect(handoff.from_agent_id).toBe('kai');
    expect(handoff.to_agent_id).toBe('serene');
    expect(handoff.reason).toBe('guest requested spa');
  });

  it('should update active agent after handoff', () => {
    const manager = new ContextManager();
    manager.handoff('guest1', 'kai', 'serene', 'handoff reason');
    const context = manager.getContext('guest1');
    expect(context.active_agent_id).toBe('serene');
  });

  it('should include context summary in handoff', () => {
    const manager = new ContextManager();
    manager.addTurn('guest1', {
      agent_id: 'kai',
      role: 'guest',
      message: 'Hello from Kai',
      timestamp: Date.now(),
    });
    const handoff = manager.handoff('guest1', 'kai', 'serene', 'domain shift');
    expect(handoff.context_summary).toBeTruthy();
  });
});
