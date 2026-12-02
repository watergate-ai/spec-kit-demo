export const meta = {
  name: 'speckit-flow',
  description: 'Spec Kit flow: specify → clarify loop → plan → tasks → analyze-fix loop → implement → converge loop',
  whenToUse: 'Run one feature through the full Spec Kit pipeline. args: {feature: "<description>", maxRounds?: 6}',
  phases: [
    { title: 'Specify', detail: 'sonnet', model: 'sonnet' },
    { title: 'Clarify', detail: 'opus, loop until no open questions', model: 'opus' },
    { title: 'Plan', detail: 'opus', model: 'opus' },
    { title: 'Tasks', detail: 'sonnet', model: 'sonnet' },
    { title: 'Analyze', detail: 'opus, loop until no findings', model: 'opus' },
    { title: 'Implement', detail: 'sonnet', model: 'sonnet' },
    { title: 'Converge', detail: 'opus, loop until spec fully satisfied', model: 'opus' },
  ],
}

const feature = typeof args === 'string' ? args : args?.feature
if (!feature) throw new Error('Pass args: {feature: "<feature description>"}')
const MAX = (args && args.maxRounds) || 6

const run = (cmd, extra) =>
  `Run the Spec Kit command /${cmd} using the Skill tool (skill "${cmd}"). ${extra || ''}
Work autonomously: do not ask the user questions; where input is needed, choose the best-justified default and record the assumption in the spec artifacts.`

const LOOP = {
  type: 'object',
  properties: {
    open: { type: 'number', description: 'items still unresolved after this round' },
    summary: { type: 'string' },
  },
  required: ['open', 'summary'],
}

// Repeat `step` until it reports open === 0 (or MAX rounds; the cap is logged, never silent).
async function until(label, phaseTitle, model, prompt) {
  for (let i = 1; i <= MAX; i++) {
    const r = await agent(prompt(i), { label: `${label} #${i}`, phase: phaseTitle, model, schema: LOOP })
    log(`${label} round ${i}: ${r.open} open — ${r.summary}`)
    if (r.open === 0) return { rounds: i, clean: true }
  }
  log(`WARNING: ${label} hit the ${MAX}-round cap with items still open`)
  return { rounds: MAX, clean: false }
}

phase('Specify')
await agent(run('speckit-specify', `Feature: ${feature}`), { label: 'specify', phase: 'Specify', model: 'sonnet' })

phase('Clarify')
const clarify = await until('clarify', 'Clarify', 'opus', i =>
  run('speckit-clarify', `Answer every question yourself with the best-justified choice and write it into the spec. Round ${i}. Report in "open" how many [NEEDS CLARIFICATION] markers or ambiguous/missing areas REMAIN (0 = spec is fully clear).`))

phase('Plan')
await agent(run('speckit-plan'), { label: 'plan', phase: 'Plan', model: 'opus' })

phase('Tasks')
await agent(run('speckit-tasks'), { label: 'tasks', phase: 'Tasks', model: 'sonnet' })

phase('Analyze')
const analyze = await until('analyze', 'Analyze', 'opus', i =>
  run('speckit-analyze', `Round ${i}. Then FIX every finding (CRITICAL to LOW) by editing spec.md, plan.md and tasks.md — do not just report. Report in "open" how many findings were found that you could NOT fix; if analyze reports zero findings, open = 0. Re-run analyze mentally only via the next round.`))

phase('Implement')
await agent(run('speckit-implement'), { label: 'implement', phase: 'Implement', model: 'sonnet' })

phase('Converge')
const converge = await until('converge', 'Converge', 'opus', i =>
  run('speckit-converge', `Round ${i}. Fix every gap between spec, tasks and code (implement missing work, make build/tests pass). Report in "open" how many gaps or failing checks REMAIN (0 = everything done and verified).`))

return { clarify, analyze, converge }
