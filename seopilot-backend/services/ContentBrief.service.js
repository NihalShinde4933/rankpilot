const MODEL = "claude-opus-4-8";

const BRIEF_SCHEMA = {
    type: "object",
    additionalProperties: false,
    properties: {
        title: { type: "string" },
        targetKeyword: { type: "string" },
        outline: { type: "array", items: { type: "string" } },
        talkingPoints: { type: "array", items: { type: "string" } },
        suggestedWordCount: { type: "integer" },
    },
    required: ["title", "targetKeyword", "outline", "talkingPoints", "suggestedWordCount"],
};

/**
 * @generateContentBrief
 * Given a keyword + brand context, asks Claude for a structured content
 * brief (title, outline, talking points). Returns null if ANTHROPIC_API_KEY
 * isn't configured — caller should show a "Live suggestions unavailable" state.
 */
export const generateContentBrief = async (project, keyword, intent = "informational") => {
    if (!process.env.ANTHROPIC_API_KEY) return null;

    try {
        const { default: Anthropic } = await import("@anthropic-ai/sdk");
        const client = new Anthropic();

        const prompt = `You are an SEO content strategist. Create a content brief for the brand "${project.name}" (${project.liveUrl}) targeting the keyword "${keyword}" (search intent: ${intent}).

Return a JSON object matching the schema: a compelling title, the target keyword, a 5-8 section outline (H2-level headers as strings), 4-6 specific talking points/facts to include, and a suggested word count appropriate for this intent and competitiveness.`;

        const response = await client.messages.create({
            model: MODEL,
            max_tokens: 1200,
            output_config: { format: { type: "json_schema", schema: BRIEF_SCHEMA } },
            messages: [{ role: "user", content: prompt }],
        });

        const text = response.content.find((b) => b.type === "text")?.text;
        return text ? JSON.parse(text) : null;
    } catch (err) {
        console.warn(`[ContentBrief] generation failed: ${err.message}`);
        return null;
    }
};