// server.js — Express API server on port 5000
const express = require('express');
const cors = require('cors');
const foodDatabase = require('./foodDatabase');

const app = express();
const PORT = 5000;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── In-memory store ─────────────────────────────────────────────────────────
let dailyLog = [];

// ── Goal presets ────────────────────────────────────────────────────────────
const GOALS = {
  weightLoss:  { calories: 1500, protein: 120, carbs: 130, fats: 45 },
  maintenance: { calories: 2000, protein: 150, carbs: 200, fats: 65 },
  muscleGain:  { calories: 2700, protein: 200, carbs: 300, fats: 80 }
};

// ── Generic fallback nutrients (per 100g) ───────────────────────────────────
const FALLBACK = { caloriesPer100g: 150, proteinPer100g: 5, carbsPer100g: 20, fatsPer100g: 5 };

// ── Helper: compute aggregate totals from current dailyLog ──────────────────
function computeTotals() {
  return dailyLog.reduce(
    (acc, entry) => ({
      totalCalories: +(acc.totalCalories + entry.calories).toFixed(2),
      totalProtein:  +(acc.totalProtein  + entry.protein).toFixed(2),
      totalCarbs:    +(acc.totalCarbs    + entry.carbs).toFixed(2),
      totalFats:     +(acc.totalFats     + entry.fats).toFixed(2)
    }),
    { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 }
  );
}

// ── Helper: scale per-100g values to actual grams ───────────────────────────
function scaleNutrients(food, grams) {
  return {
    calories: +((food.caloriesPer100g * grams) / 100).toFixed(2),
    protein:  +((food.proteinPer100g  * grams) / 100).toFixed(2),
    carbs:    +((food.carbsPer100g    * grams) / 100).toFixed(2),
    fats:     +((food.fatsPer100g     * grams) / 100).toFixed(2)
  };
}

// ── Helper: generate a simple unique id ─────────────────────────────────────
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ── Routes ──────────────────────────────────────────────────────────────────

// GET /api/foods — return the full food database
app.get('/api/foods', (req, res) => {
  try {
    res.status(200).json(foodDatabase);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/goals — return goal presets
app.get('/api/goals', (req, res) => {
  try {
    res.status(200).json(GOALS);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/log — return current log and totals
app.get('/api/log', (req, res) => {
  try {
    res.status(200).json({ dailyLog, totals: computeTotals() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/foods/scan — simulates AI image scan, returns random food with random portion
app.post('/api/foods/scan', (req, res) => {
  try {
    const randomFood = foodDatabase[Math.floor(Math.random() * foodDatabase.length)];
    // Random portion weight between 80–250g
    const grams = Math.floor(Math.random() * (250 - 80 + 1)) + 80;
    const nutrients = scaleNutrients(randomFood, grams);

    res.status(200).json({
      id:       randomFood.id,
      name:     randomFood.name,
      grams,
      calories: nutrients.calories,
      protein:  nutrients.protein,
      carbs:    nutrients.carbs,
      fats:     nutrients.fats
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/log — log a food entry
app.post('/api/log', (req, res) => {
  try {
    const { foodName, grams } = req.body;

    // Validation
    if (!foodName || typeof foodName !== 'string' || foodName.trim() === '') {
      return res.status(400).json({ error: 'foodName is required and must be a non-empty string.' });
    }
    const parsedGrams = parseFloat(grams);
    if (isNaN(parsedGrams) || parsedGrams <= 0) {
      return res.status(400).json({ error: 'grams must be a positive number.' });
    }

    // Case-insensitive partial match in food DB
    const lowerName = foodName.trim().toLowerCase();
    const matchedFood = foodDatabase.find(f => f.name.toLowerCase().includes(lowerName));

    // Use matched food or fallback
    const baseFood = matchedFood
      ? matchedFood
      : { ...FALLBACK, name: foodName.trim() };

    const nutrients = scaleNutrients(baseFood, parsedGrams);

    const newEntry = {
      id:        generateId(),
      foodName:  matchedFood ? matchedFood.name : foodName.trim(),
      grams:     parsedGrams,
      calories:  nutrients.calories,
      protein:   nutrients.protein,
      carbs:     nutrients.carbs,
      fats:      nutrients.fats,
      timestamp: new Date().toISOString()
    };

    dailyLog.push(newEntry);

    res.status(201).json({ entry: newEntry, totals: computeTotals() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/log/:id — remove a log entry
app.delete('/api/log/:id', (req, res) => {
  try {
    const { id } = req.params;
    const initialLength = dailyLog.length;
    dailyLog = dailyLog.filter(entry => entry.id !== id);

    if (dailyLog.length === initialLength) {
      return res.status(404).json({ error: `Log entry with id "${id}" not found.` });
    }

    res.status(200).json({ totals: computeTotals() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Calorie Tracker API running on http://localhost:${PORT}`);
});
