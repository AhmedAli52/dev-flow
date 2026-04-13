/* js/ai.js — Gemini 2.0 Flash AI Layer */

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

async function callGemini(prompt) {
  const key = State.apiKey;
  if (!key) return '⚠️ No Gemini API key set. Go to **Settings** to add yours.\n\n' + fallbackAI(prompt);

  const systemCtx = `You are DevFlow AI — an embedded assistant in a developer project management tool.
Workspace snapshot:
- Projects: ${State.projects.map(p => p.name).join(', ') || 'none'}
- Tasks: ${State.tasks.length} total | ${State.tasks.filter(t => t.status === 'done').length} done | ${State.tasks.filter(t => t.status === 'in-progress').length} in-progress
- High-priority pending: ${State.tasks.filter(t => t.priority === 'high' && t.status !== 'done').length}
Be concise, technical, and actionable. Use markdown formatting. Speak like a senior engineer.`;

  try {
    const res = await fetch(`${GEMINI_URL}?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemCtx }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.72, maxOutputTokens: 900 }
      })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || `HTTP ${res.status}`);
    }
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
  } catch (e) {
    return `❌ Gemini error: ${e.message}\n\n${fallbackAI(prompt)}`;
  }
}

function fallbackAI(prompt) {
  const p = prompt.toLowerCase();
  if (p.includes('sprint') || p.includes('plan'))
    return `**Sprint Planning (2-week cycle):**\n\n• **Capacity:** 20–25 story points\n• **Ceremonies:** Planning → Standup → Review → Retro\n\n**Suggested sprint structure:**\n1. Core feature (8–10 pts)\n2. Bug fixes & tech debt (4–5 pts)\n3. Testing & documentation (4 pts)\n4. Buffer for unknowns (2–3 pts)\n\nWant me to break down a specific epic into stories?`;
  if (p.includes('bug') || p.includes('debug') || p.includes('error'))
    return `**Systematic Debug Strategy:**\n\n1. **Reproduce** — Get a consistent failing case\n2. **Isolate** — Binary search the code path\n3. **Hypothesize** — What changed recently?\n4. **Test** — Write a failing test first\n5. **Fix** — Minimal, targeted change\n6. **Verify** — Confirm tests pass + regression check\n\n*Tip: Check git blame on the affected lines — often reveals the "why".*`;
  if (p.includes('architect') || p.includes('design') || p.includes('system'))
    return `**Recommended Stack Architecture:**\n\n**Frontend:** Next.js 14 App Router + TypeScript + Tailwind\n**Backend:** Node.js + Fastify or Python + FastAPI\n**Database:** PostgreSQL (primary) + Redis (cache/sessions)\n**Auth:** JWT with refresh token rotation + httpOnly cookies\n**Queue:** BullMQ for async jobs\n**Deploy:** Vercel (FE) + Railway/Fly.io (BE)\n**CI/CD:** GitHub Actions → staging → prod\n\nWant me to dig into any layer?`;
  if (p.includes('review') || p.includes('code'))
    return `**Code Review Checklist:**\n\n✅ **Correctness** — Does it do what it claims?\n✅ **Edge cases** — Null checks, empty arrays, auth boundaries\n✅ **Error handling** — No swallowed exceptions\n✅ **Security** — Input validation, no secrets in code\n✅ **Performance** — N+1 queries, unnecessary re-renders\n✅ **Readability** — Self-documenting names, minimal comments\n✅ **Tests** — Critical paths covered\n✅ **DRY** — No duplicated logic`;
  if (p.includes('task') || p.includes('breakdown') || p.includes('feature'))
    return `**Feature Task Breakdown Template:**\n\n**Research & Design (2–3h)**\n• Define acceptance criteria\n• DB schema + API contract\n\n**Backend (4–8h)**\n• Data model + migrations\n• Service layer + tests\n• API endpoints\n\n**Frontend (4–6h)**\n• UI components\n• API integration\n• Loading/error states\n\n**QA & Deploy (2h)**\n• Integration tests\n• Staging deploy + review\n• Production release`;
  return `I can help with:\n\n• **Sprint planning** — velocity, story points, ceremonies\n• **Architecture** — stack decisions, system design\n• **Code reviews** — patterns, security, performance\n• **Debugging** — systematic troubleshooting approaches\n• **Task breakdown** — epics → stories → tasks\n\nWhat are you working on?`;
}
