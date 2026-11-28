import { createKnowledgeActionAgents } from '../../../knowledge/infrastructure/ai/knowledge-action-agents';
import { Agent } from '@mastra/core/agent';
import { silenceStandaloneAgent } from '../../../../infrastructure/ai/standalone-agent-logger';
import type {
    ModelRouterModelId,
    OpenAICompatibleConfig,
    ModelRouterLanguageModel,
} from '@mastra/core/llm';
import { getLocalPrompt } from '@languon/prompts';
/** Canonical static definition reused by runtime construction and metadata inspection. */
export function textAgentDefinition(
    id: 'text-translation-agent' | 'text-detection-agent',
) {
    return { id, name: id, instructions: getLocalPrompt(id) };
}

/** Runtime-only primitives: user content requires authenticated durable jobs and accounting. */
export function createTextsAgents(options: {
    model:
        ModelRouterModelId | OpenAICompatibleConfig | ModelRouterLanguageModel;
}) {
    const create = (id: 'text-translation-agent' | 'text-detection-agent') => {
        const agent = new Agent({
            ...textAgentDefinition(id),
            model: options.model,
            defaultGenerateOptionsLegacy: { maxRetries: 0, maxSteps: 1 },
            defaultStreamOptionsLegacy: { maxRetries: 0, maxSteps: 1 },
            defaultOptions: { maxSteps: 1 },
        });

        silenceStandaloneAgent(agent);

        return agent;
    };

    return {
        textTranslationAgent: create('text-translation-agent'),
        textDetectionAgent: create('text-detection-agent'),
        ...createKnowledgeActionAgents(options),
    };
}
