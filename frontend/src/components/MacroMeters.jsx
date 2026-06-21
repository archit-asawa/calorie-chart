import React from 'react';

/**
 * MacroMeters — three horizontal mini progress bars for Protein, Carbs, Fats.
 * Each bar is capped at 100% width but shows a red border if exceeded.
 *
 * @prop {object} totals       - { totalProtein, totalCarbs, totalFats }
 * @prop {object} currentGoal  - { protein, carbs, fats }
 */
function MacroMeters({ totals, currentGoal }) {
  const macros = [
    {
      key:     'protein',
      label:   'Protein',
      unit:    'g',
      current: totals?.totalProtein ?? 0,
      target:  currentGoal?.protein ?? 150,
      color:   '#a855f7'   // purple
    },
    {
      key:     'carbs',
      label:   'Carbohydrates',
      unit:    'g',
      current: totals?.totalCarbs ?? 0,
      target:  currentGoal?.carbs ?? 200,
      color:   '#f97316'   // orange
    },
    {
      key:     'fats',
      label:   'Fats',
      unit:    'g',
      current: totals?.totalFats ?? 0,
      target:  currentGoal?.fats ?? 65,
      color:   '#eab308'   // yellow
    }
  ];

  return (
    <div className="macro-meters-card">
      <h2 className="macro-meters-title">Macronutrients</h2>
      <div className="macro-meters-list">
        {macros.map(({ key, label, unit, current, target, color }) => {
          const rawPercent    = (current / target) * 100;
          const cappedPercent = Math.min(rawPercent, 100);
          const exceeded      = rawPercent > 100;

          return (
            <div key={key} className="macro-item">
              <div className="macro-item-header">
                <span className="macro-label">{label}</span>
                <span className="macro-value" style={{ color }}>
                  {current.toFixed(1)} / {target}{unit}
                </span>
              </div>
              <div
                className={`macro-track${exceeded ? ' macro-track--exceeded' : ''}`}
                aria-label={`${label}: ${Math.round(rawPercent)}% of goal`}
              >
                <div
                  className="macro-fill"
                  style={{ width: `${cappedPercent}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MacroMeters;
