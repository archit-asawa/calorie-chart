import React from 'react';

/**
 * GoalToggle — three-button pill segmented control.
 * Clicking a button sets selectedGoal in parent. Active button is highlighted.
 * Switching goals does NOT clear the daily log.
 */
function GoalToggle({ selectedGoal, onGoalChange }) {
  const goals = [
    { key: 'weightLoss',  label: 'Weight Loss',  emoji: '🔥' },
    { key: 'maintenance', label: 'Maintenance',   emoji: '⚖️' },
    { key: 'muscleGain',  label: 'Muscle Gain',   emoji: '💪' }
  ];

  return (
    <div className="goal-toggle-wrapper">
      <p className="goal-toggle-label">Daily Goal</p>
      <div className="goal-toggle" role="group" aria-label="Select daily goal">
        {goals.map(({ key, label, emoji }) => (
          <button
            key={key}
            id={`goal-btn-${key}`}
            className={`goal-btn${selectedGoal === key ? ' goal-btn--active' : ''}`}
            onClick={() => onGoalChange(key)}
            aria-pressed={selectedGoal === key}
          >
            <span className="goal-btn-emoji">{emoji}</span>
            <span className="goal-btn-text">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default GoalToggle;
