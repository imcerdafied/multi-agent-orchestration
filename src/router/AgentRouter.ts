import { InteractionRequest, RoutingDecision, RoutingRule, IntentClassifier } from '../types/routing';
import { AgentRegistry } from '../registry/AgentRegistry';
import { KeywordIntentClassifier } from './defaultClassifier';

export class AgentRouter {
  private rules: Map<string, RoutingRule> = new Map();
  private classifier: IntentClassifier = new KeywordIntentClassifier();
  private confidenceThreshold: number = 0.3;

  addRule(rule: RoutingRule): void {
    this.rules.set(`${rule.domain}:${rule.agent_id}`, rule);
  }

  setClassifier(classifier: IntentClassifier): void {
    this.classifier = classifier;
  }

  setConfidenceThreshold(threshold: number): void {
    this.confidenceThreshold = Math.max(0, Math.min(1, threshold));
  }

  route(request: InteractionRequest, registry: AgentRegistry): RoutingDecision {
    const intents = this.classifier.classify(request.message, request.context);
    const candidates: Array<{ agent_id: string; confidence: number; domain: string }> = [];

    for (const intent of intents) {
      for (const rule of this.rules.values()) {
        if (rule.domain === intent.domain) {
          const agent = registry.get(rule.agent_id);
          if (agent && agent.active) {
            candidates.push({
              agent_id: rule.agent_id,
              confidence: intent.confidence,
              domain: intent.domain,
            });
          }
        }
      }
    }

    candidates.sort((a, b) => b.confidence - a.confidence);

    if (candidates.length === 0 || candidates[0].confidence < this.confidenceThreshold) {
      const defaultAgent = registry.getActive()[0];
      if (!defaultAgent) {
        throw new Error('No active agents registered');
      }
      return {
        selected_agent_id: defaultAgent.id,
        confidence: 0.2,
        reasoning: ['No intent match above threshold; using default'],
        alternatives: candidates.slice(1, 3),
        fallback: true,
      };
    }

    return {
      selected_agent_id: candidates[0].agent_id,
      confidence: candidates[0].confidence,
      reasoning: [`Intent domain: ${candidates[0].domain}`, 'Matched routing rule'],
      alternatives: candidates.slice(1, 3),
      fallback: false,
    };
  }
}
