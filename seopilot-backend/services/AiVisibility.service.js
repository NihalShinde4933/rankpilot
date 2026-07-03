/**
 * @AiVisibilityService
 * Assesses how visible a brand is across AI answer engines (ChatGPT, Claude,
 * Perplexity, Gemini, Copilot) and generates tailored SEO recommendations.
 *
 * If ANTHROPIC_API_KEY is set, this queries Claude (claude-opus-4-8) using the
 * full project context. Otherwise it returns the deterministic simulated
 * assessment so the feature works end-to-end with zero configuration. Both
 * paths return the identical shape.
 */

const MODEL = 'claude-opus-4-8';

const AI_SCHEMA = {
    type: 'object',
    additionalProperties: false,
    properties: {
        score: { type: 'integer' },
        sharePct: { type: 'integer' },
        engines: {
            type: 'array',
            items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                    name: { type: 'string' },
                    mentioned: { type: 'boolean' },
                    sentiment: { type: 'string', enum: ['positive', 'neutral', 'negative', 'absent'] },
                    rank: { type: 'integer' },
                },
                required: ['name', 'mentioned', 'sentiment', 'rank'],
            },
        },
        mentions: {
            type: 'array',
            items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                    prompt: { type: 'string' },
                    summary: { type: 'string' },
                },
                required: ['prompt', 'summary'],
            },
        },
        recommendations: { type: 'array', items: { type: 'string' } },
    },
    required: ['score', 'sharePct', 'engines', 'mentions', 'recommendations'],
};

/**
 * @assessAiVisibility
 * @param {object} project    { name, liveUrl, keywords }
 * @param {object} fallback   simulated aiVisibility block from SeoMetrics
 * @returns { aiVisibility, recommendations, source }
 */
export const assessAiVisibility = async (project, fallback) => {
    const simulated = {
        aiVisibility: fallback,
        recommendations: defaultRecommendations(project),
        source: 'simulated',
    };

    if (!process.env.ANTHROPIC_API_KEY) {
        return simulated;
    }

    try {
        // Lazy import so the backend runs even if the SDK isn't installed.
        const { default: Anthropic } = await import('@anthropic-ai/sdk');
        const client = new Anthropic();

        const keywords = (project.keywords || []).slice(0, 10).join(', ') || '(none specified)';
        const prompt = `You are an AI-search-visibility analyst. Assess how likely the brand below is to be surfaced by AI answer engines (ChatGPT, Claude, Perplexity, Gemini, Copilot) for its market, and give concrete, prioritized SEO recommendations to improve that visibility.

Brand: ${project.name}
Website: ${project.liveUrl}
Target keywords: ${keywords}

Return a JSON object matching the schema. For each of the five engines give a realistic mentioned/sentiment/rank estimate (rank 0 when not mentioned). "score" and "sharePct" are 0-100. "mentions" are 2-4 representative prompts where the brand could surface, each with a one-line summary. "recommendations" are 4-6 specific, actionable steps.`;

        const response = await client.messages.create({
            model: MODEL,
            max_tokens: 2000,
            output_config: { format: { type: 'json_schema', schema: AI_SCHEMA } },
            messages: [{ role: 'user', content: prompt }],
        });

        const text = response.content.find((b) => b.type === 'text')?.text;
        if (!text) return simulated;

        const parsed = JSON.parse(text);
        const { recommendations = [], ...aiVisibility } = parsed;

        return {
            aiVisibility,
            recommendations: recommendations.length ? recommendations : simulated.recommendations,
            source: 'claude',
        };
    } catch (err) {
        console.warn(`[AiVisibility] Claude call failed, using simulation: ${err.message}`);
        return simulated;
    }
};

/** Sensible default recommendations used when Claude isn't available. */
function defaultRecommendations(project) {
    const brand = project.name || 'your brand';
    return [
        `Publish authoritative, well-structured content answering the top questions in ${brand}'s niche so AI engines can cite it.`,
        'Add clear schema.org structured data (Organization, FAQ, Product) to help AI models extract facts reliably.',
        'Earn mentions on high-authority third-party sites — AI answers lean heavily on widely-cited sources.',
        'Keep an up-to-date, factual "About" and comparison pages; AI engines favor sources with clear, current entity info.',
        'Target long-tail, intent-rich keywords in natural-language phrasing that matches how users prompt AI assistants.',
    ];
}
