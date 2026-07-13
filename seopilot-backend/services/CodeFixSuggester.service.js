const MODEL = "claude-opus-4-8";

const FIX_SCHEMA = {
    type: "object",
    additionalProperties: false,
    properties: {
        explanation: { type: "string" },
        updatedFileContent: { type: "string" },
    },
    required: ["explanation", "updatedFileContent"],
};

/**
 * @suggestCodeFix
 * Feeds the current file content + a specific audit issue to Claude, gets
 * back the full corrected file content + a plain-English explanation.
 * Returns null if ANTHROPIC_API_KEY isn't configured.
 */
export const suggestCodeFix = async (fileContent, filePath, issue) => {
    if (!process.env.ANTHROPIC_API_KEY) return null;

    try {
        const { default: Anthropic } = await import("@anthropic-ai/sdk");
        const client = new Anthropic();

        const prompt = `You are a senior frontend engineer fixing an SEO issue in a Next.js codebase.

File: ${filePath}
Issue: ${issue.title}
Description: ${issue.description}
How to fix: ${issue.howToFix}

Current file content:
\`\`\`
${fileContent}
\`\`\`

Return a JSON object with:
- "explanation": a short (2-3 sentence) plain-English summary of what you changed and why.
- "updatedFileContent": the COMPLETE corrected file content, preserving all unrelated code exactly as-is. Only change what's needed to fix the described issue.`;

        const response = await client.messages.create({
            model: MODEL,
            max_tokens: 4000,
            output_config: { format: { type: "json_schema", schema: FIX_SCHEMA } },
            messages: [{ role: "user", content: prompt }],
        });

        const text = response.content.find((b) => b.type === "text")?.text;
        return text ? JSON.parse(text) : null;
    } catch (err) {
        console.warn(`[CodeFixSuggester] failed: ${err.message}`);
        return null;
    }
};