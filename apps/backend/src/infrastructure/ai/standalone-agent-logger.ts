import type { Agent } from '@mastra/core/agent';
import { noopLogger } from '@mastra/core/logger';

/** The pinned SDK registers a standalone agent's logger through its primitive hook. */
export function silenceStandaloneAgent(
    agent: Pick<Agent, '__registerPrimitives'>,
) {
    agent.__registerPrimitives({ logger: noopLogger });
}
