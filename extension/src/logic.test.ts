import { describe, it, expect } from 'vitest';

// Simulating the extraction logic from content_script.ts
function extractJson(text) {
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || 
                     text.match(/\{[\s\S]*"slides"[\s\S]*\}/) || 
                     text.match(/\[\s*\{[\s\S]*\}\s*\]/);
    if (jsonMatch) {
        try {
            const jsonStr = (jsonMatch[1] || jsonMatch[0]).trim();
            return JSON.parse(jsonStr);
        } catch (e) {
            return null;
        }
    }
    return null;
}

describe('Gemini Response Extractor', () => {
    it('should extract JSON from a standard markdown code block', () => {
        const rawResponse = "Here is your presentation:\n\n```json\n{\n  \"slides\": [{\"title\": \"Test\"}]\n}\n```\nI hope this helps!";
        const result = extractJson(rawResponse);
        expect(result).not.toBeNull();
        expect(result.slides[0].title).toBe('Test');
    });

    it('should extract raw JSON without backticks', () => {
        const rawResponse = "{\n  \"slides\": [{\"title\": \"Raw\"}]\n}";
        const result = extractJson(rawResponse);
        expect(result).not.toBeNull();
        expect(result.slides[0].title).toBe('Raw');
    });

    it('should handle malformed text gracefully', () => {
        const rawResponse = "I can't do that Dave.";
        const result = extractJson(rawResponse);
        expect(result).toBeNull();
    });
});
