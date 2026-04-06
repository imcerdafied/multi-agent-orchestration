# Multi-Agent Orchestration SDK

Coordination layer for multiple specialized AI agents at Paradise Resort & Spa.

## Quick Start

```bash
npm install
npm run demo
npm test
```

## Key Concepts

- **Registry Module**: Define agent configurations (persona, capabilities, constraints, escalation rules).
- **Router Module**: Classify intent and route interactions to the right agent.
- **Context Module**: Maintain conversation state and behavioral context across agents.
- **Orchestrator Module**: Single entry point that coordinates all modules and executes handlers.

## Demo

Run the 8-step Paradise Resort & Spa demo:

```bash
npm run demo
```

This demonstrates: agent registration, initial routing, domain-specific routing, context continuity, behavioral context injection, explicit handoff, escalation triggers, and multi-guest concurrency.

## Design Principles

1. Zero infrastructure (in-memory, no external services)
2. LLM-agnostic (handlers are plain TypeScript functions)
3. Typed everything (TypeScript, no `any`)
4. Context portable (serializable to JSON)
5. Agents are declarative (config, not code)
6. Handoffs are first-class (not edge cases)

## Testing

30+ tests cover all modules, escalation rules, handoff mechanics, and multi-guest concurrency.

```bash
npm test
```
