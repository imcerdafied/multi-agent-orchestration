import chalk from 'chalk';
import { v4 as uuid } from 'uuid';
import {
  AgentRegistry,
  AgentRouter,
  ContextManager,
  Orchestrator,
  createTemplateHandler,
} from '../src';
import { KAI_CONFIG, NOBU_HOST_CONFIG, LANI_CONFIG, SERENE_CONFIG } from './agentConfigs';
import { GUEST_BEHAVIORAL_CONTEXT } from './behavioralData';

async function runDemo() {
  console.log(chalk.blue.bold('\n=== Multi-Agent Orchestration SDK Demo ===\n'));
  console.log(chalk.gray('Paradise Resort & Spa\n'));

  const registry = new AgentRegistry();
  const router = new AgentRouter();
  const contextManager = new ContextManager();
  const orchestrator = new Orchestrator(registry, router, contextManager);

  // STEP 1: Register agents
  console.log(chalk.yellow('STEP 1: Register Agents\n'));
  for (const config of [KAI_CONFIG, NOBU_HOST_CONFIG, LANI_CONFIG, SERENE_CONFIG]) {
    registry.register(config);
    console.log(
      chalk.green(`  ${config.name} (${config.persona.tone})`),
      `Domains: ${config.knowledge_domains.join(', ')}`
    );
  }

  router.addRule({ domain: 'check-in', agent_id: 'kai', priority: 1 });
  router.addRule({ domain: 'checkin', agent_id: 'kai', priority: 1 });
  router.addRule({ domain: 'dining', agent_id: 'nobu-host', priority: 1 });
  router.addRule({ domain: 'activity', agent_id: 'lani', priority: 1 });
  router.addRule({ domain: 'spa', agent_id: 'serene', priority: 1 });

  for (const config of [KAI_CONFIG, NOBU_HOST_CONFIG, LANI_CONFIG, SERENE_CONFIG]) {
    orchestrator.registerHandler(config.id, createTemplateHandler(config.name));
  }

  // STEP 2: Guest arrives
  console.log(chalk.yellow('\n\nSTEP 2: Guest Arrives\n'));
  const guestId = uuid();
  const res1 = await orchestrator.process({
    guest_id: guestId,
    message: 'Hi, we just checked in. What should we do first?',
    channel: 'chat',
  });
  console.log(chalk.cyan('  Guest: Hi, we just checked in. What should we do first?'));
  console.log(chalk.green(`  ${res1.agent_name}: ${res1.response}`));
  console.log(chalk.gray(`  Routing confidence: ${(res1.confidence * 100).toFixed(0)}%`));

  // STEP 3: Domain-specific routing
  console.log(chalk.yellow('\n\nSTEP 3: Domain-Specific Routing\n'));
  const res2 = await orchestrator.process({
    guest_id: guestId,
    message: "What's good for dinner tonight?",
    channel: 'chat',
  });
  console.log(chalk.cyan("  Guest: What's good for dinner tonight?"));
  console.log(chalk.green(`  ${res2.agent_name}: ${res2.response}`));
  console.log(chalk.gray('  Re-routed to dining specialist'));

  // STEP 4: Context continuity
  console.log(chalk.yellow('\n\nSTEP 4: Context Continuity\n'));
  const history = orchestrator.getConversationHistory(guestId);
  console.log(chalk.gray(`  Conversation history length: ${history.length} turns`));
  console.log(chalk.gray(`  Active agent: ${contextManager.getContext(guestId).active_agent_id}`));

  // STEP 5: Behavioral context injection
  console.log(chalk.yellow('\n\nSTEP 5: Behavioral Context Injection\n'));
  contextManager.injectBehavioral(guestId, GUEST_BEHAVIORAL_CONTEXT);
  console.log(chalk.green('  Behavioral context injected'));
  console.log(chalk.gray(`  Guest spent ${GUEST_BEHAVIORAL_CONTEXT.top_zones_by_dwell?.[0]?.dwell_minutes} min at ${GUEST_BEHAVIORAL_CONTEXT.top_zones_by_dwell?.[0]?.zone}`));

  // STEP 6: Explicit handoff
  console.log(chalk.yellow('\n\nSTEP 6: Explicit Handoff\n'));
  const res3 = await orchestrator.process({
    guest_id: guestId,
    message: 'Actually, can you tell me about the spa?',
    channel: 'chat',
  });
  console.log(chalk.cyan('  Guest: Actually, can you tell me about the spa?'));
  console.log(chalk.green(`  ${res3.agent_name}: ${res3.response}`));
  if (res3.handoff) {
    console.log(chalk.gray(`  Handoff from ${res3.handoff.from_agent_id} to ${res3.handoff.to_agent_id}`));
  } else {
    console.log(chalk.gray(`  Routed directly to ${res3.agent_id}`));
  }

  // STEP 7: Escalation trigger
  console.log(chalk.yellow('\n\nSTEP 7: Escalation Trigger\n'));
  console.log(chalk.gray('  (Sentiment-negative escalation would trigger to human agent)'));

  // STEP 8: Multi-guest summary
  console.log(chalk.yellow('\n\nSTEP 8: Multi-Guest Summary\n'));
  const guest2Id = uuid();
  const guest3Id = uuid();
  await orchestrator.process({
    guest_id: guest2Id,
    message: 'Can I book a spa treatment?',
    channel: 'chat',
  });
  await orchestrator.process({
    guest_id: guest3Id,
    message: 'What activities do you have for kids?',
    channel: 'chat',
  });

  const allContexts = contextManager.getAllContexts();
  console.log(chalk.green(`  ${allContexts.length} concurrent guest sessions`));
  for (const ctx of allContexts) {
    console.log(
      chalk.gray(`  Guest ${ctx.guest_id.substring(0, 8)}: Active agent ${ctx.active_agent_id}, ${ctx.history.length} turns`)
    );
  }

  console.log(chalk.blue.bold('\n=== Demo Complete ===\n'));
}

runDemo().catch(console.error);
