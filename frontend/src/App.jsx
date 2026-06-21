import React, { useState, useEffect, useRef } from 'react';
import { getLog, getGoals } from './api.js';

import GoalToggle       from './components/GoalToggle.jsx';
import LoggingPanel     from './components/LoggingPanel.jsx';
import CalorieBudgetBar from './components/CalorieBudgetBar.jsx';
import MacroMeters      from './components/MacroMeters.jsx';
import WarningModal     from './components/WarningModal.jsx';
import HistoryList      from './components/HistoryList.jsx';

/**
 * App.jsx — root component, owns all state.
 * Passes data and callbacks down to child components via props.
 */
function App() {
  // ── State ──────────────────────────────────────────────────────────────────
  const [dailyLog,        setDailyLog]        = useState([]);
  const [totals,          setTotals]          = useState({ totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 });
  const [selectedGoal,    setSelectedGoal]    = useState('maintenance');
  const [goalTargets,     setGoalTargets]     = useState(null);
  const [showWarningModal,setShowWarningModal] = useState(false);
  const [loading,         setLoading]         = useState(true);
  const [initError,       setInitError]       = useState(null);

  // Track previous calorie total to detect the crossing edge (over-budget trigger ONCE)
  const prevCaloriesRef = useRef(0);
  const modalTriggeredRef = useRef(false);  // prevents re-trigger while already over budget

  // ── On mount: fetch goals + existing log ───────────────────────────────────
  useEffect(() => {
    async function initialize() {
      try {
        const [goalsData, logData] = await Promise.all([getGoals(), getLog()]);
        setGoalTargets(goalsData);
        setDailyLog(logData.dailyLog);
        setTotals(logData.totals);
        prevCaloriesRef.current = logData.totals.totalCalories;
      } catch (err) {
        setInitError('Could not connect to the backend. Make sure the server is running on port 5000.');
      } finally {
        setLoading(false);
      }
    }
    initialize();
  }, []);

  // ── Warning modal: trigger once when crossing from under to over budget ─────
  useEffect(() => {
    if (!goalTargets) return;
    const target   = goalTargets[selectedGoal].calories;
    const current  = totals.totalCalories;
    const previous = prevCaloriesRef.current;

    // Detect upward crossing: was under or at budget, now over
    if (previous <= target && current > target && !modalTriggeredRef.current) {
      setShowWarningModal(true);
      modalTriggeredRef.current = true;
    }

    // Reset the "already triggered" flag if we come back under budget
    if (current <= target) {
      modalTriggeredRef.current = false;
    }

    prevCaloriesRef.current = current;
  }, [totals.totalCalories, selectedGoal, goalTargets]);

  // ── Callbacks ──────────────────────────────────────────────────────────────

  /** Called by LoggingPanel after a successful POST /api/log */
  function handleLogAdded(entry, updatedTotals) {
    setDailyLog(prev => [...prev, entry]);
    setTotals(updatedTotals);
  }

  /** Called by HistoryList after a successful DELETE /api/log/:id */
  function handleDelete(id, updatedTotals) {
    setDailyLog(prev => prev.filter(item => item.id !== id));
    setTotals(updatedTotals);
  }

  /** Goal toggle — never clears log, only changes the reference target */
  function handleGoalChange(newGoal) {
    // Reset modal trigger state so crossing can fire again on new goal
    modalTriggeredRef.current = false;
    prevCaloriesRef.current   = totals.totalCalories;
    setSelectedGoal(newGoal);
  }

  // ── Derived state ──────────────────────────────────────────────────────────
  const currentGoal   = goalTargets ? goalTargets[selectedGoal] : null;
  const overAmount    = currentGoal ? totals.totalCalories - currentGoal.calories : 0;

  // ── Render ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner" />
        <p>Connecting to server...</p>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="app-error">
        <span className="app-error-icon">❌</span>
        <h2>Connection Error</h2>
        <p>{initError}</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="app-wrapper">
      {/* Header */}
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-logo">
            <span className="app-logo-icon">🥗</span>
            <span className="app-logo-text">CalorieTrack</span>
          </div>
          <p className="app-tagline">Smart Macro Dashboard</p>
        </div>
      </header>

      {/* Main container */}
      <main className="container" id="main-content">

        {/* 1. Goal Toggle */}
        <GoalToggle
          selectedGoal={selectedGoal}
          onGoalChange={handleGoalChange}
        />

        {/* 2. Calorie Budget Bar */}
        {currentGoal && (
          <CalorieBudgetBar
            totals={totals}
            currentGoal={currentGoal}
          />
        )}

        {/* 3. Macro Meters */}
        {currentGoal && (
          <MacroMeters
            totals={totals}
            currentGoal={currentGoal}
          />
        )}

        {/* 4. Logging Panel */}
        <LoggingPanel onLogAdded={handleLogAdded} />

        {/* 5. History List */}
        <HistoryList
          dailyLog={dailyLog}
          onDelete={handleDelete}
        />
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>CalorieTrack © {new Date().getFullYear()} — Track. Improve. Thrive.</p>
      </footer>

      {/* Warning Modal */}
      <WarningModal
        show={showWarningModal}
        overAmount={overAmount}
        onClose={() => setShowWarningModal(false)}
      />
    </div>
  );
}

export default App;
