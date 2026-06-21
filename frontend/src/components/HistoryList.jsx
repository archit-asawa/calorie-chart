import React from 'react';
import { deleteLog } from '../api.js';

/**
 * HistoryList — table of all logged food entries with delete buttons.
 * Clicking the trash button removes the entry and refreshes parent totals.
 *
 * @prop {array}    dailyLog    - array of log entries from backend
 * @prop {function} onDelete    - called with updated totals after deletion
 */
function HistoryList({ dailyLog, onDelete }) {
  async function handleDelete(id) {
    try {
      const result = await deleteLog(id);
      onDelete(id, result.totals);
    } catch (err) {
      console.error('Delete failed:', err.message);
    }
  }

  if (!dailyLog || dailyLog.length === 0) {
    return (
      <div className="history-card">
        <h2 className="history-title">Today's Log</h2>
        <div className="history-empty">
          <span className="history-empty-icon">🍽️</span>
          <p>No foods logged yet. Start by adding a meal above!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history-card">
      <h2 className="history-title">
        Today's Log
        <span className="history-count">{dailyLog.length} item{dailyLog.length !== 1 ? 's' : ''}</span>
      </h2>
      <div className="history-table-wrapper">
        <table className="history-table" aria-label="Daily food log">
          <thead>
            <tr>
              <th>Food</th>
              <th>Grams</th>
              <th>Calories</th>
              <th>Protein</th>
              <th>Carbs</th>
              <th>Fats</th>
              <th>Time</th>
              <th aria-label="Actions"></th>
            </tr>
          </thead>
          <tbody>
            {dailyLog.map((entry, index) => {
              const time = new Date(entry.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              });
              return (
                <tr key={entry.id} className={index % 2 === 0 ? 'row-even' : 'row-odd'}>
                  <td className="history-food-name">{entry.foodName}</td>
                  <td>{entry.grams}g</td>
                  <td className="history-calories">{entry.calories} kcal</td>
                  <td>{entry.protein.toFixed(1)}g</td>
                  <td>{entry.carbs.toFixed(1)}g</td>
                  <td>{entry.fats.toFixed(1)}g</td>
                  <td className="history-time">{time}</td>
                  <td>
                    <button
                      id={`delete-btn-${entry.id}`}
                      className="delete-btn"
                      onClick={() => handleDelete(entry.id)}
                      aria-label={`Remove ${entry.foodName} from log`}
                      title="Remove from log"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default HistoryList;
