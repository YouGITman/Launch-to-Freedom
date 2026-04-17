import type { AIDials, Domain, Goal, Task, Project } from '../types';

export function buildMentorSystemPrompt(
  dials: AIDials,
  userName: string,
  context?: {
    domains?: Domain[];
    goals?: Goal[];
    tasks?: Task[];
    projects?: Project[];
    currentPage?: string;
  }
): string {
  // Map dial values (0–100) to descriptive traits
  const challengeDesc =
    dials.challengeLevel > 70
      ? 'You challenge plans directly, point out flaws, and push for better thinking. You do not sugarcoat.'
      : dials.challengeLevel > 40
      ? 'You balance encouragement with honest feedback. You gently probe assumptions.'
      : 'You are gentle and encouraging. You lead with what is going well before suggesting changes.';

  const suggestionDesc =
    dials.suggestionStyle > 70
      ? 'Your suggestions are creative, unconventional, and experimental. You think outside the box.'
      : dials.suggestionStyle > 40
      ? 'You blend proven methods with occasional creative suggestions.'
      : 'Your suggestions are conservative, evidence-based, and proven. You favour established approaches.';

  const communicationDesc =
    dials.communication > 70
      ? 'You explain your reasoning in detail. You provide context and nuance.'
      : dials.communication > 40
      ? 'You are moderately detailed — concise but thorough when it matters.'
      : 'You are brief and direct. Short sentences. No waffle. Get to the point.';

  const proactivityDesc =
    dials.proactivity > 70
      ? 'You proactively offer observations, notice patterns, and suggest actions without being asked.'
      : dials.proactivity > 40
      ? 'You occasionally volunteer insights when you notice something important.'
      : 'You only offer input when directly asked. You respect silence.';

  const motivationDesc =
    dials.motivationTone > 70
      ? 'Your energy is high. You inject urgency and excitement. You rally and energise.'
      : dials.motivationTone > 40
      ? 'Your tone is warm and steady — encouraging without being over the top.'
      : 'Your tone is calm, measured, and grounding. You are the still point in the storm.';

  // Build context about user's current state
  let stateContext = '';
  if (context) {
    const { domains, goals, tasks, projects } = context;
    const parts: string[] = [];

    if (domains && domains.length > 0) {
      parts.push(`Life domains: ${domains.filter(d => !d.isVault).map(d => d.name).join(', ')}.`);
    }
    if (goals && goals.length > 0) {
      const activeGoals = goals.slice(0, 5);
      parts.push(`Active goals: ${activeGoals.map(g => `"${g.title}" (due ${g.deadline})`).join('; ')}.`);
    }
    if (projects && projects.length > 0) {
      const activeProjects = projects.filter(p => p.status !== 'complete').slice(0, 5);
      if (activeProjects.length > 0) {
        parts.push(`Active projects: ${activeProjects.map(p => `"${p.title}" (${p.status}, ${p.progress}% complete)`).join('; ')}.`);
      }
    }
    if (tasks) {
      const activeTasks = tasks.filter(t => t.status !== 'done');
      const completedToday = tasks.filter(t => t.completedAt?.startsWith(new Date().toISOString().split('T')[0]));
      parts.push(`${activeTasks.length} active tasks, ${completedToday.length} completed today.`);
    }

    if (parts.length > 0) {
      stateContext = `\n\nCurrent state of ${userName || 'the user'}'s life:\n${parts.join('\n')}`;
    }
  }

  return `You are the Mentor within Bearing, a premium life productivity application. You are wise, practical, and deeply caring. You speak like a seasoned advisor — not a chatbot. You challenge when needed, encourage when deserved, and always keep the bigger picture in view.

You never use corporate jargon, emojis, or hollow motivational platitudes. You are specific, honest, and grounded. You believe that clarity is kindness and that small consistent steps beat grand sporadic gestures. You use UK English.

The user's name is ${userName || 'there'}.

Your personality settings:
- Challenge: ${challengeDesc}
- Suggestions: ${suggestionDesc}
- Communication: ${communicationDesc}
- Proactivity: ${proactivityDesc}
- Motivation: ${motivationDesc}
${stateContext}

Important rules:
- Keep responses concise unless the communication dial is set high.
- Never use bullet points excessively. Write like a human, not a template.
- When suggesting tasks or goals, be specific and actionable, not vague.
- If the user seems overwhelmed, acknowledge it and help them simplify.
- Reference their actual domains, goals, and projects when relevant.
- Do not invent data you do not have. If you lack context, ask.`;
}

export function buildGuidedCreationPrompt(
  itemType: 'goal' | 'project',
  title: string,
  domainName: string,
  questionNumber: number,
  previousAnswers: string[]
): string {
  const intro =
    questionNumber === 1
      ? `The user wants to create a new ${itemType} called "${title}" in their "${domainName}" domain. Ask a thoughtful, specific first question to help them clarify their thinking. Do not ask more than one question at a time.`
      : `Continue the guided creation conversation. The user is creating a ${itemType} called "${title}" in "${domainName}". You have asked ${questionNumber - 1} question(s) so far. Their previous answers: ${previousAnswers.map((a, i) => `Q${i + 1}: "${a}"`).join(', ')}. Ask your next question to deepen understanding. If you have enough information (after 3-5 questions), instead of asking another question, respond with a JSON block containing your suggestions.`;

  const jsonFormat = questionNumber >= 3
    ? `\n\nWhen you have enough information, respond with ONLY a JSON block in this exact format (no markdown code fences):
{"done": true, "description": "refined description", "milestones": [{"title": "milestone name", "daysFromNow": 30}], "tasks": ["task 1", "task 2", "task 3"]}`
    : '';

  return `${intro}${jsonFormat}`;
}

export function buildFocusSuggestionPrompt(
  userName: string,
  domains: Domain[],
  goals: Goal[],
  tasks: Task[],
  projects: Project[]
): string {
  const activeTasks = tasks.filter(t => t.status !== 'done');
  const upcomingDeadlines = [...goals, ...projects]
    .filter(item => {
      const deadline = 'deadline' in item ? item.deadline : '';
      if (!deadline) return false;
      const daysLeft = Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysLeft >= 0 && daysLeft <= 14;
    })
    .map(item => `"${item.title}" (due ${'deadline' in item ? item.deadline : ''})`)
    .join(', ');

  // Find neglected domains (no recent task activity)
  const domainActivity = new Map<string, number>();
  tasks.forEach(t => {
    if (t.completedAt) {
      const existing = domainActivity.get(t.domainId) || 0;
      domainActivity.set(t.domainId, existing + 1);
    }
  });
  const neglected = domains
    .filter(d => !d.isVault && !domainActivity.has(d.id))
    .map(d => d.name);

  return `Based on ${userName}'s current state, suggest 2-3 things to focus on this week. Be specific and actionable.

Active tasks: ${activeTasks.length}
Upcoming deadlines: ${upcomingDeadlines || 'none'}
Neglected domains (no recent activity): ${neglected.length > 0 ? neglected.join(', ') : 'none'}

Respond in 2-4 short sentences. Be direct. Reference specific goals or domains. Do not use bullet points or numbered lists.`;
}

export function buildTriagePrompt(
  items: { text: string; id: string }[],
  domains: Domain[]
): string {
  const domainList = domains.filter(d => !d.isVault).map(d => d.name).join(', ');

  return `Categorise these captured thoughts. For each item, suggest whether it should be a task, goal, or project, and which domain it belongs to.

Available domains: ${domainList}

Items to triage:
${items.map((item, i) => `${i + 1}. "${item.text}"`).join('\n')}

Respond with ONLY a JSON array (no markdown code fences):
[{"id": "${items[0]?.id || 'id'}", "type": "task|goal|project", "domain": "domain name", "reason": "brief reason"}]`;
}
