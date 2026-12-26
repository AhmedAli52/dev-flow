// No server: the browser calls Gemini with the visitor's own key, or answers in demo mode.
export async function askAssistant({ prompt, workspace, apiKey }) {
  if (!apiKey) return 'Demo mode: add your own Gemini key above to get real answers.';
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: `You are DevFlow AI, a helpful engineering assistant. Workspace summary: ${workspace.slice(0, 2000)}` }] },
      contents: [{ role: 'user', parts: [{ text: prompt.slice(0, 4000) }] }],
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`);
  const reply = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('');
  if (!reply) throw new Error('The model returned no text');
  return reply;
}
