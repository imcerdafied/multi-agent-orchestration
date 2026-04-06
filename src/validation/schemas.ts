import Ajv from 'ajv';

const ajv = new Ajv();

const agentConfigSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    persona: {
      type: 'object',
      properties: {
        system_prompt: { type: 'string' },
        tone: { enum: ['formal', 'casual', 'warm', 'playful'] },
        name_display: { type: 'string' },
        greeting_template: { type: 'string' },
        farewell_template: { type: 'string' },
      },
      required: ['system_prompt', 'tone', 'name_display'],
    },
    capabilities: { type: 'array', items: { type: 'string' } },
    knowledge_domains: { type: 'array', items: { type: 'string' } },
    constraints: { type: 'array' },
    escalation_rules: { type: 'array' },
    active: { type: 'boolean' },
  },
  required: ['id', 'name', 'persona', 'capabilities', 'knowledge_domains', 'constraints', 'escalation_rules', 'active'],
};

export const validateAgentConfig = ajv.compile(agentConfigSchema);
