/* ============ First-run guidance and next-goal selection ============
 * Device-local only. The three guide runs are deliberately separate from
 * online play and daily challenges. Existing saves without onboarding state
 * are marked legacy and are not forced through the new path.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.Onboarding = api.Onboarding;
    root.NextGoal = api.NextGoal;
  }
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const TOTAL_RUNS = 3;
  const STEPS = [
    { run: 1, id: 'eat-and-grow', type: 'eat', target: 3,
      title: 'EAT & GROW', description: 'Steer with your mouse, touch or arrow keys. Eat 3 food orbs to grow.' },
    { run: 2, id: 'stay-in-the-field', type: 'survive', target: 20,
      title: 'STAY IN THE FIELD', description: 'Survive for 20 seconds. Use boost carefully because it burns length.' },
    { run: 3, id: 'find-treasure', type: 'collect', target: 2,
      title: 'FIND TREASURE', description: 'Collect 2 adventure items. Stored skills can be used with 1 / 2 or the skill buttons.' },
  ];

  function plainObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function count(value, fallback = 0) {
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback;
  }

  /* Ensure is called with the previous save by UI.loadSave. With no second
     argument it treats an existing save as legacy, which keeps direct callers
     and cloud-restored saves from accidentally enrolling in the guide. */
  function ensure(save, previous) {
    if (!plainObject(save)) return null;
    const hasPreviousArgument = arguments.length > 1;
    const prior = hasPreviousArgument ? previous : save;
    let state = plainObject(save.onboarding) ? { ...save.onboarding } : null;
    if (!state) {
      const isNew = hasPreviousArgument && (!prior ||
        (prior.tutorialSeen === false && count(prior.games) === 0));
      state = {
        active: isNew, legacy: !isNew, completed: false, skipped: false,
        completedRuns: 0, startedAt: '', lastRunId: '', lastRunAt: '',
      };
    }
    state.completedRuns = Math.min(TOTAL_RUNS, count(state.completedRuns));
    state.completed = state.completed === true || state.completedRuns >= TOTAL_RUNS;
    state.skipped = state.skipped === true;
    state.legacy = state.legacy === true;
    state.active = state.active === true && !state.legacy && !state.completed && !state.skipped;
    if (typeof state.startedAt !== 'string') state.startedAt = '';
    if (typeof state.lastRunId !== 'string') state.lastRunId = '';
    if (typeof state.lastRunAt !== 'string') state.lastRunAt = '';
    save.onboarding = state;
    return state;
  }

  function currentStep(state) {
    return state && state.active && !state.completed && !state.skipped && state.completedRuns < TOTAL_RUNS
      ? STEPS[state.completedRuns] : null;
  }

  function status(save) {
    const state = ensure(save);
    if (!state) return { active: false, completedRuns: 0, total: TOTAL_RUNS, step: null,
      completed: true, skipped: false, legacy: true };
    return {
      active: state.active, completedRuns: state.completedRuns, total: TOTAL_RUNS,
      step: currentStep(state) ? { ...currentStep(state) } : null,
      completed: state.completed, skipped: state.skipped, legacy: state.legacy,
    };
  }

  /* Start is idempotent. It returns the context to attach to Game.start and
     whether this call opened the path for analytics. */
  function begin(save, now = Date.now()) {
    const state = ensure(save);
    const step = currentStep(state);
    if (!step) return { started: false, context: null };
    let started = false;
    if (!state.startedAt) {
      state.startedAt = new Date(now).toISOString();
      started = true;
    }
    return { started, context: { step: step.run, completedRuns: state.completedRuns, runId: '' } };
  }

  function runContext(save) {
    const state = ensure(save);
    const step = currentStep(state);
    return step ? { step: step.run, completedRuns: state.completedRuns, runId: '' } : null;
  }

  /* A finished death summary is the only run that can advance the path. An
     incomplete guided objective retries the same step; it never skips ahead.
     Quitting or closing the tab does not consume a run either. */
  function recordRun(save, summary, now = Date.now()) {
    const state = ensure(save);
    const context = summary && plainObject(summary.onboarding) ? summary.onboarding : null;
    const step = currentStep(state);
    if (!state || !state.active || !step || !context || !context.runId) return null;
    if (Number(context.step) !== step.run || state.lastRunId === String(context.runId)) return null;
    if (summary.challenge || (summary.mode && summary.mode !== 'solo')) return null;

    const objective = plainObject(summary.objective) ? summary.objective : null;
    const target = Number(objective && objective.target);
    const progress = Number(objective && objective.progress);
    const goalComplete = !!(objective && objective.complete === true &&
      (!objective.type || objective.type === step.type) &&
      (!Number.isFinite(target) || target === step.target) &&
      (!Number.isFinite(progress) || !Number.isFinite(target) || progress >= target));
    const runId = String(context.runId);
    state.lastRunId = runId;
    state.lastRunAt = new Date(now).toISOString();

    if (!goalComplete) {
      // Keep the current step and its progress. A later run gets a fresh
      // runId, so retrying cannot be confused with a duplicate death event.
      return { step: step.run, completed: false, goalComplete: false,
        retry: true, runId };
    }

    state.completedRuns = Math.min(TOTAL_RUNS, state.completedRuns + 1);
    state.completed = state.completedRuns >= TOTAL_RUNS;
    state.active = !state.completed;
    return {
      step: state.completedRuns, completed: state.completed,
      goalComplete: true, retry: false, runId,
    };
  }

  function skip(save, now = Date.now()) {
    const state = ensure(save);
    if (!state || state.legacy || state.completed) return false;
    state.skipped = true;
    state.completed = true;
    state.active = false;
    if (!state.lastRunAt) state.lastRunAt = new Date(now).toISOString();
    return true;
  }

  function getSystem(name, systems) {
    if (systems && systems[name]) return systems[name];
    return root && root[name] ? root[name] : null;
  }

  function missionProgress(item) {
    const target = count(item && item.target, 1) || 1;
    const progress = Math.min(target, count(item && item.progress));
    return { progress, target };
  }

  function missionGoal(item, kind, action) {
    const progress = missionProgress(item);
    const ready = progress.progress >= progress.target;
    return {
      id: String(item.id || `${kind}-${item.type}`), kind,
      title: ready ? `CLAIM ${kind === 'daily' ? 'DAILY' : 'WEEKLY'} REWARD` : `NEXT ${kind.toUpperCase()} GOAL`,
      description: String(item.desc || item.title || 'Keep exploring'),
      progress: `${progress.progress} / ${progress.target}`,
      action, actionLabel: ready ? 'VIEW MISSIONS' : 'PLAY SOLO', tab: kind === 'daily' ? 'today' : 'weekly',
    };
  }

  /* Choose one concrete next action rather than showing a generic retention
     message. Ready claims open the existing mission/pass UI; unfinished goals
     start a regular solo run. No reward is granted by this selector. */
  function next(save, summary = {}, now = Date.now(), systems = {}) {
    const guide = status(save);
    if (guide.active && guide.step) {
      return {
        id: `guide-${guide.step.run}`, kind: 'guide',
        title: `ROOKIE RUN ${guide.step.run} OF ${TOTAL_RUNS}`,
        description: guide.step.description,
        progress: `${guide.completedRuns} / ${TOTAL_RUNS} GUIDE RUNS`,
        action: 'play', actionLabel: 'PLAY NEXT GUIDE RUN',
      };
    }

    const quests = getSystem('Quests', systems);
    if (quests && quests.state) {
      // Read the already-bound state instead of calling list(), so selecting a
      // goal cannot roll a UTC period or write storage as a side effect.
      const daily = Array.isArray(quests.state.items) ? quests.state.items : [];
      const weekly = quests.state.weekly && Array.isArray(quests.state.weekly.items)
        ? quests.state.weekly.items : [];
      const readyDaily = daily.find((item) => item && !item.claimed && missionProgress(item).progress >= missionProgress(item).target);
      if (readyDaily) return missionGoal(readyDaily, 'daily', 'missions');
      const readyWeekly = weekly.find((item) => item && !item.claimed && missionProgress(item).progress >= missionProgress(item).target);
      if (readyWeekly) return missionGoal(readyWeekly, 'weekly', 'missions');
      const dailyGoal = daily.find((item) => item && !item.claimed && missionProgress(item).progress < missionProgress(item).target);
      if (dailyGoal) return missionGoal(dailyGoal, 'daily', 'play');
      const weeklyGoal = weekly.find((item) => item && !item.claimed && missionProgress(item).progress < missionProgress(item).target);
      if (weeklyGoal) return missionGoal(weeklyGoal, 'weekly', 'play');
    }

    const retention = getSystem('LocalRetention', systems);
    if (retention && typeof retention.status === 'function') {
      const checkin = retention.status(save, now);
      if (checkin.days > 0) return {
        id: `checkin-${checkin.today}`, kind: 'checkin', title: 'DAILY CHECK-IN',
        description: `Claim day ${checkin.nextDay} of the seven-day check-in cycle.`,
        progress: `DAY ${checkin.nextDay} / 7`, action: 'missions', actionLabel: 'VIEW CHECK-IN', tab: 'today',
      };
    }

    const season = getSystem('LocalSeason', systems);
    if (season && typeof season.sync === 'function' && Array.isArray(season.tiers)) {
      const state = season.sync(save, now);
      if (!state.blocked) {
        const tier = season.tiers.find((item) => !state.state.claimed.includes(item.id) && state.state.xp < item.xp);
        const ready = season.tiers.find((item) => !state.state.claimed.includes(item.id) && state.state.xp >= item.xp);
        const target = ready || tier;
        if (target) return {
          id: `pass-${target.id}`, kind: 'pass', title: ready ? 'CLAIM PRACTICE PASS' : 'NEXT PRACTICE PASS TIER',
          description: ready ? `Tier ${target.id} is ready to claim in Local Practice Pass.` : `Reach ${target.xp} XP to unlock tier ${target.id}.`,
          progress: `${Math.floor(state.state.xp)} / ${target.xp} XP`, action: 'season', actionLabel: 'OPEN PRACTICE PASS',
        };
      }
    }

    const challenge = getSystem('DailyChallenge', systems);
    if (challenge && typeof challenge.current === 'function') {
      const rule = challenge.current(now);
      const state = save && plainObject(save.dailyChallenge) ? save.dailyChallenge : null;
      const stateDate = state && typeof state.date === 'string' ? state.date : '';
      const currentState = rule && stateDate === rule.date ? state : null;
      // A claim belongs to its own UTC date. An older claimed state must roll
      // over and offer the new day, while a future-dated state stays blocked.
      if (rule && stateDate <= rule.date && (!currentState || !currentState.claimed)) {
        const best = currentState ? count(currentState.best) : 0;
        return {
          id: `challenge-${rule.date}`, kind: 'challenge', title: 'TRY DAILY CHALLENGE',
          description: rule.objective, progress: `${Math.min(best, rule.target)} / ${rule.target}`,
          action: 'challenge', actionLabel: 'VIEW CHALLENGE', tab: 'challenge',
        };
      }
    }

    return {
      id: 'keep-exploring', kind: 'play', title: 'KEEP EXPLORING',
      description: 'Finish another solo run to earn Local Practice Pass XP.',
      progress: 'SOLO RUN', action: 'play', actionLabel: 'PLAY SOLO',
    };
  }

  return { Onboarding: { TOTAL_RUNS, STEPS, ensure, status, begin, runContext, recordRun, skip },
    NextGoal: { next, TOTAL_RUNS } };
});
