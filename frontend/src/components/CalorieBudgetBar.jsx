import React from 'react';

/**
 * CalorieBudgetBar — large top progress bar showing calorie intake vs goal.
 * Color logic:
 *   - Green  (#2ecc71) if under 80% of target
 *   - Blue   (#3498db) if 80–100%
 *   - Crimson (#dc143c) if over 100%
 * Fill width is capped at 100% for the visual bar; actual % used for color + text.
 *
 * @prop {object} totals         - { totalCalories, ... }
 * @prop {object} currentGoal   - { calories, protein, carbs, fats }
 */
function CalorieBudgetBar({ totals, currentGoal }) {
  const consumed = totals?.totalCalories ?? 0;
  const target   = currentGoal?.calories ?? 2000;

  const rawPercent    = (consumed / target) * 100;
  const cappedPercent = Math.min(rawPercent, 100);

  let barColor;
  if (rawPercent > 100)      barColor = '#dc143c';
  else if (rawPercent >= 80) barColor = '#3498db';
  else                        barColor = '#2ecc71';

  return (
    <div className="calorie-bar-card">
      <div className="calorie-bar-header">
        <h2 className="calorie-bar-title">Calorie Budget</h2>
        <span className="calorie-bar-text" style={{ color: barColor }}>
          {Math.round(consumed)} / {target} kcal
        </span>
      </div>
      <div className="calorie-bar-track" aria-label={`${Math.round(rawPercent)}% of daily calorie goal consumed`}>
        <div
          className="calorie-bar-fill"
          style={{ width: `${cappedPercent}%`, backgroundColor: barColor }}
        />
      </div>
      <p className="calorie-bar-sub">
        {rawPercent > 100
          ? `${Math.round(consumed - target)} kcal over budget`
          : `${Math.round(target - consumed)} kcal remaining`}
      </p>
    </div>
  );
}

export default CalorieBudgetBar;
