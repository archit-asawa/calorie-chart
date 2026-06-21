import React from 'react';

/**
 * WarningModal — shown when daily calorie budget is exceeded.
 * Renders a fixed overlay with a centered white card.
 * @prop {boolean}  show           - controls render
 * @prop {number}   overAmount     - kcal over budget
 * @prop {function} onClose        - sets showWarningModal = false in parent
 */
function WarningModal({ show, overAmount, onClose }) {
  if (!show) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-card">
        <div className="modal-icon">⚠️</div>
        <h2 id="modal-title" className="modal-title">Daily Budget Exceeded!</h2>
        <p className="modal-body">
          You are <span className="modal-over-amount">+{Math.round(overAmount)} kcal</span> over your
          daily calorie goal. Consider lighter snacks for the rest of the day.
        </p>
        <button id="modal-close-btn" className="modal-btn" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  );
}

export default WarningModal;
