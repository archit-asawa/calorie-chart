import React, { useState, useEffect } from 'react';
import { addLog, scanFood, getFoods } from '../api.js';

/**
 * LoggingPanel — food logging card.
 * - Manual: select food from dropdown + enter grams → "Add Food"
 * - Scan: "📷 AI Image Scan" → auto-submits, dropdown updates to show scanned food
 *
 * @prop {function} onLogAdded  - called with (entry, totals) after successful log
 */
function LoggingPanel({ onLogAdded }) {
  const [foodOptions,        setFoodOptions]        = useState([]);
  const [foodOptionsLoading, setFoodOptionsLoading] = useState(true);
  const [selectedFoodName,   setSelectedFoodName]   = useState('');
  const [grams,              setGrams]              = useState('');
  const [errors,             setErrors]             = useState({});
  const [scanning,           setScanning]           = useState(false);
  const [submitting,         setSubmitting]         = useState(false);
  const [toast,              setToast]              = useState(null);

  // ── Fetch food options on mount ───────────────────────────────────────────
  useEffect(() => {
    async function loadFoods() {
      try {
        const data = await getFoods();
        setFoodOptions(data);
      } catch (err) {
        // On failure, leave foodOptions empty — dropdown will show disabled state
        setFoodOptions([]);
      } finally {
        setFoodOptionsLoading(false);
      }
    }
    loadFoods();
  }, []);

  // ── Validation ─────────────────────────────────────────────────────────────
  function validate(name, gramsVal) {
    const newErrors = {};
    if (!name || name.trim() === '') {
      newErrors.foodName = 'Please select a food item.';
    }
    const numGrams = parseFloat(gramsVal);
    if (!gramsVal || isNaN(numGrams) || numGrams <= 0) {
      newErrors.grams = 'Enter a positive number for grams.';
    }
    return newErrors;
  }

  // ── Show toast notification ────────────────────────────────────────────────
  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  // ── Manual submit ──────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate(selectedFoodName, grams);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const result = await addLog(selectedFoodName, parseFloat(grams));
      onLogAdded(result.entry, result.totals);
      setSelectedFoodName('');
      setGrams('');
      showToast(`✅ Logged: ${result.entry.foodName}`);
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  // ── AI scan (auto-submits, updates dropdown to match scanned food) ─────────
  async function handleScan() {
    setScanning(true);
    setErrors({});
    try {
      const scanned = await scanFood();
      // Auto-submit with scanned values
      const result = await addLog(scanned.name, scanned.grams);
      onLogAdded(result.entry, result.totals);
      // Update dropdown to reflect scanned food (scanned.name matches foodOptions exactly)
      setSelectedFoodName(scanned.name);
      // Reset after a brief moment so the user can see what was scanned
      setTimeout(() => setSelectedFoodName(''), 2000);
      showToast(`📷 Scanned: ${scanned.name} (${scanned.grams}g)`);
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setScanning(false);
    }
  }

  const isFormDisabled    = submitting || scanning;
  const isAddBtnDisabled  = isFormDisabled || selectedFoodName === '' || !grams || parseFloat(grams) <= 0;

  return (
    <div className="logging-panel-card">
      <h2 className="logging-panel-title">Log Food</h2>

      {/* Toast */}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <form className="logging-form" onSubmit={handleSubmit} noValidate>
        {/* Food Dropdown */}
        <div className="form-group">
          <label htmlFor="food-name-select" className="form-label">Food Item</label>
          <select
            id="food-name-select"
            className={`form-select${errors.foodName ? ' form-input--error' : ''}`}
            value={selectedFoodName}
            onChange={e => {
              setSelectedFoodName(e.target.value);
              setErrors(prev => ({ ...prev, foodName: undefined }));
            }}
            disabled={isFormDisabled || foodOptionsLoading}
          >
            {foodOptionsLoading ? (
              <option value="">Loading foods...</option>
            ) : (
              <>
                <option value="">-- Select a food --</option>
                {foodOptions.map(food => (
                  <option key={food.id} value={food.name}>
                    {food.name}
                  </option>
                ))}
              </>
            )}
          </select>
          {errors.foodName && <span className="form-error">{errors.foodName}</span>}
        </div>

        {/* Grams — unchanged from original */}
        <div className="form-group">
          <label htmlFor="grams-input" className="form-label">Amount (grams)</label>
          <input
            id="grams-input"
            type="number"
            className={`form-input${errors.grams ? ' form-input--error' : ''}`}
            placeholder="e.g. 150"
            value={grams}
            min="1"
            step="any"
            onChange={e => { setGrams(e.target.value); setErrors(prev => ({ ...prev, grams: undefined })); }}
            disabled={isFormDisabled}
          />
          {errors.grams && <span className="form-error">{errors.grams}</span>}
        </div>

        {/* Submit error */}
        {errors.submit && <p className="form-error form-error--submit">{errors.submit}</p>}

        {/* Buttons */}
        <div className="logging-btns">
          <button
            id="add-food-btn"
            type="submit"
            className="btn btn-primary"
            disabled={isAddBtnDisabled}
          >
            {submitting ? 'Adding...' : '+ Add Food'}
          </button>

          <button
            id="scan-food-btn"
            type="button"
            className="btn btn-scan"
            onClick={handleScan}
            disabled={isFormDisabled}
          >
            {scanning ? 'Scanning...' : '📷 AI Image Scan'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default LoggingPanel;
