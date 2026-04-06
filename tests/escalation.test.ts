import { describe, it, expect } from 'vitest';
import { KAI_CONFIG, SERENE_CONFIG } from '../demo/agentConfigs';

describe('Escalation Rules', () => {
  it('should have out_of_domain escalation rule', () => {
    const rule = KAI_CONFIG.escalation_rules.find(r => r.trigger === 'out_of_domain');
    expect(rule).toBeTruthy();
    expect(rule?.target).toBe('agent');
  });

  it('should have sentiment_negative escalation rule on Serene', () => {
    const rule = SERENE_CONFIG.escalation_rules[0];
    expect(rule.trigger).toBe('sentiment_negative');
    expect(rule.target).toBe('human');
  });
});
