import { describe, it, expect } from 'vitest';
import { AgentRegistry } from '../src/registry/AgentRegistry';
import { KAI_CONFIG, NOBU_HOST_CONFIG } from '../demo/agentConfigs';

describe('AgentRegistry', () => {
  it('should register and retrieve an agent', () => {
    const registry = new AgentRegistry();
    registry.register(KAI_CONFIG);
    expect(registry.get('kai')).toEqual(KAI_CONFIG);
  });

  it('should list all agents', () => {
    const registry = new AgentRegistry();
    registry.register(KAI_CONFIG);
    registry.register(NOBU_HOST_CONFIG);
    expect(registry.list()).toHaveLength(2);
  });

  it('should return null for nonexistent agent', () => {
    const registry = new AgentRegistry();
    expect(registry.get('nonexistent')).toBeNull();
  });

  it('should validate agent config', () => {
    const registry = new AgentRegistry();
    const validation = registry.validate(KAI_CONFIG);
    expect(validation.valid).toBe(true);
  });

  it('should reject invalid config', () => {
    const registry = new AgentRegistry();
    const invalidConfig = { id: 'test' };
    expect(() => registry.register(invalidConfig as any)).toThrow();
  });

  it('should get only active agents', () => {
    const registry = new AgentRegistry();
    registry.register(KAI_CONFIG);
    const inactiveConfig = { ...NOBU_HOST_CONFIG, active: false };
    registry.register(inactiveConfig);
    expect(registry.getActive()).toHaveLength(1);
  });

  it('should count agents', () => {
    const registry = new AgentRegistry();
    registry.register(KAI_CONFIG);
    expect(registry.count()).toBe(1);
  });
});
