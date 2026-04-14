/* js/ai.js — Multi-Model Gemini Integration */

/**
 * Service Layer: callGemini
 * Dynamically routes requests based on the model selected in Settings.
 */
async function callGemini(prompt) {
    const apiKey = State.apiKey;
    const selectedModel = State.model || 'gemini-3-flash-preview'; // Fallback to Flash 3
    
    // Dynamic URL generation based on user selection in renderSettings()
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent`;

    if (!apiKey) {
        console.warn("AI Core: Missing API Credentials.");
        return `⚠️ Configuration Error: No Gemini API key detected.\n\n${fallbackAI(prompt)}`;
    }

    // Senior Context Injection
    const systemContext = {
        role: "system",
        parts: [{
            text: `You are DevFlow AI, a Senior Systems Engineer.
            
            WORKSPACE STATUS:
            - Active Projects: ${State.projects.map(p => p.name).join(', ') || 'None'}
            - Total Tasks: ${State.tasks.length}
            - Completed: ${State.tasks.filter(t => t.status === 'done').length}
            
            Strictly follow Senior Engineering standards in your markdown responses.`
        }]
    };

    try {
        const response = await fetch(`${API_URL}?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                systemInstruction: systemContext, 
                contents: [{
                    role: 'user',
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    // Pulling maxOutputTokens dynamically from your slider in renderSettings()
                    maxOutputTokens: parseInt(document.getElementById('maxTokens')?.value) || 2000,
                    temperature: 0.72,
                    topP: 0.95
                }
            })
        });

        if (!response.ok) {
            const errorPayload = await response.json();
            throw new Error(errorPayload.error?.message || `HTTP ${response.status}`);
        }

        const result = await response.json();
        const generatedText = result.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!generatedText) throw new Error("Empty response from AI Gateway.");

        // Update Usage Stats in State (Matching your renderSettings counters)
        State.stats.generated++;
        State.stats.words += generatedText.split(/\s+/).length;

        return generatedText;

    } catch (error) {
        console.error("AI Service Error:", error);
        return `❌ Runtime Exception: ${error.message}\n\n${fallbackAI(prompt)}`;
    }
}

/**
 * Strategy Pattern: FallbackAI
 * (Kept identical for architectural consistency)
 */
function fallbackAI(prompt) {
    const query = prompt.toLowerCase();
    if (query.includes('architect') || query.includes('design')) {
        return `**Reference Architecture:**\n- **Runtime:** Node.js (LTS)\n- **Pattern:** Layered Service-Repository.`;
    }
    return `System offline. Using deterministic fallback. I can assist with Architecture or Debugging.`;
}
