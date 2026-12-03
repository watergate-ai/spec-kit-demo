import { useReducer, useRef, useState } from 'react';
import { formatMonth, todayLocal } from '../budget/dates';
import { emptyState, reducer, type Action, type TrackerState } from '../budget/state';
import { loadState, saveState, type LoadResult } from '../budget/storage';
import { computeSummary } from '../budget/summary';
import { Breakdown } from './Breakdown';
import { BudgetForm } from './BudgetForm';
import { ExpenseForm } from './ExpenseForm';
import { ExpenseList } from './ExpenseList';
import { SummaryCard } from './SummaryCard';
import { text } from './text';
import './tracker.css';

const newId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);

function init(): { state: TrackerState; load: LoadResult } {
  const load = loadState();
  return { state: load.status === 'ok' ? load.state : emptyState, load };
}

export function Tracker() {
  // Loaded once on mount; the lazy initializer never runs again.
  const initial = useRef<ReturnType<typeof init> | null>(null);
  if (initial.current === null) initial.current = init();
  const loadStatus = initial.current.load.status;

  const [state, rawDispatch] = useReducer(reducer, initial.current.state);
  const [saveFailed, setSaveFailed] = useState(false);
  const today = todayLocal();
  const summary = computeSummary(state, today);

  // Compute the next state here so the exact state that is persisted is the one rendered.
  const stateRef = useRef(state);
  stateRef.current = state;
  function dispatch(action: Action) {
    const next = reducer(stateRef.current, action);
    stateRef.current = next;
    rawDispatch(action);
    setSaveFailed(!saveState(next));
  }

  return (
    <main className="tracker">
      <header>
        <h1 className="ds-text-title">{text.pageTitle}</h1>
        <p className="tracker__subtitle">{formatMonth(summary.month)}</p>
      </header>
      <div className="tracker__notices" role="status">
        {loadStatus === 'corrupt' ? <p className="tracker__notice">{text.notices.corrupt}</p> : null}
        {loadStatus === 'unavailable' ? (
          <p className="tracker__notice">{text.notices.unavailable}</p>
        ) : null}
        {saveFailed ? <p className="tracker__notice">{text.notices.saveFailed}</p> : null}
      </div>
      <div className="tracker__grid">
        <SummaryCard budget={state.budget} summary={summary} />
        <BudgetForm budget={state.budget} onSet={(amount) => dispatch({ type: 'setBudget', amount })} />
        <ExpenseForm
          today={today}
          onAdd={(value) => dispatch({ type: 'addExpense', expense: { id: newId(), ...value } })}
        />
        <ExpenseList
          expenses={summary.expenses}
          onDelete={(id) => dispatch({ type: 'deleteExpense', id })}
        />
        <Breakdown summary={summary} />
      </div>
    </main>
  );
}
