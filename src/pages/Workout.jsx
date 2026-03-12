import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PROGRAM } from "../lib/program";
import { supabase } from "../lib/supabase";
import { getProgressionHint } from "../lib/helpers";

export default function Workout() {
  const { dayId } = useParams();
  const navigate = useNavigate();
  const day = PROGRAM.find((d) => d.id === dayId);

  const [lastSessionData, setLastSessionData] = useState({});
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!day) return;

    async function fetchLastSession() {
      const exerciseNames = day.exercises.map((e) => e.name);
      const { data } = await supabase
        .from("sets")
        .select("exercise_name, set_number, weight, reps, rir")
        .in("exercise_name", exerciseNames)
        .order("created_at", { ascending: false });

      if (!data) return;

      // Group by exercise, keep only the most recent complete set of sets
      const grouped = {};
      const seen = {};
      for (const row of data) {
        const key = row.exercise_name;
        if (!seen[key]) {
          seen[key] = new Set();
          grouped[key] = [];
        }
        const setKey = `${key}-${row.set_number}`;
        if (!seen[key].has(row.set_number)) {
          seen[key].add(row.set_number);
          grouped[key].push(row);
        }
      }

      setLastSessionData(grouped);

      // Pre-populate form with last session weights
      const initial = {};
      for (const exercise of day.exercises) {
        const lastSets = grouped[exercise.name] || [];
        initial[exercise.name] = [];
        for (let i = 0; i < exercise.sets; i++) {
          const lastSet = lastSets.find((s) => s.set_number === i + 1);
          initial[exercise.name].push({
            weight: lastSet ? String(lastSet.weight) : "",
            reps: "",
            rir: "2",
          });
        }
      }
      setFormData(initial);
    }

    fetchLastSession();
  }, [day]);

  if (!day) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-slate-400">Workout not found.</p>
      </div>
    );
  }

  function updateSet(exerciseName, setIndex, field, value) {
    setFormData((prev) => {
      const updated = { ...prev };
      updated[exerciseName] = [...(updated[exerciseName] || [])];
      updated[exerciseName][setIndex] = {
        ...updated[exerciseName][setIndex],
        [field]: value,
      };
      return updated;
    });
  }

  async function handleFinish() {
    setSaving(true);

    // Create workout row
    const { data: workout, error: workoutError } = await supabase
      .from("workouts")
      .insert({ day_name: day.name })
      .select()
      .single();

    if (workoutError) {
      alert("Error saving workout: " + workoutError.message);
      setSaving(false);
      return;
    }

    // Collect all sets
    const sets = [];
    for (const exercise of day.exercises) {
      const exerciseSets = formData[exercise.name] || [];
      for (let i = 0; i < exerciseSets.length; i++) {
        const s = exerciseSets[i];
        if (s.weight || s.reps) {
          sets.push({
            workout_id: workout.id,
            exercise_name: exercise.name,
            set_number: i + 1,
            weight: parseFloat(s.weight) || 0,
            reps: parseInt(s.reps) || 0,
            rir: parseInt(s.rir) ?? 2,
          });
        }
      }
    }

    if (sets.length > 0) {
      const { error: setsError } = await supabase.from("sets").insert(sets);
      if (setsError) {
        alert("Error saving sets: " + setsError.message);
        setSaving(false);
        return;
      }
    }

    navigate("/complete", { state: { setsLogged: sets.length, dayName: day.name } });
  }

  return (
    <div className="min-h-screen bg-slate-900 pb-24">
      <header className="px-4 pt-6 pb-4 sticky top-0 bg-slate-900 z-10 border-b border-slate-800">
        <button
          onClick={() => navigate("/")}
          className="text-blue-400 text-sm mb-2 inline-block"
        >
          &larr; Back
        </button>
        <h1 className="text-xl font-bold text-slate-100">{day.name}</h1>
      </header>

      <div className="px-4 space-y-6 mt-4">
        {day.exercises.map((exercise) => {
          const lastSets = lastSessionData[exercise.name] || [];
          const hint = getProgressionHint(lastSets, exercise.repRange);
          const exerciseSets = formData[exercise.name] || [];

          return (
            <div
              key={exercise.name}
              className="bg-slate-800 rounded-xl p-4 border border-slate-700"
            >
              <div className="mb-3">
                <h3 className="font-semibold text-slate-100">
                  {exercise.name}
                </h3>
                <p className="text-slate-400 text-sm">
                  {exercise.sets} sets &times; {exercise.repRange} reps
                </p>
                {hint && (
                  <p className="text-sm mt-1 text-amber-400">{hint}</p>
                )}
                {lastSets.length > 0 && (
                  <p className="text-slate-500 text-xs mt-1">
                    Last:{" "}
                    {lastSets
                      .sort((a, b) => a.set_number - b.set_number)
                      .map((s) => `${s.weight}×${s.reps}`)
                      .join(", ")}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-[2rem_1fr_1fr_1fr] gap-2 text-xs text-slate-500 px-1">
                  <span>Set</span>
                  <span>Weight</span>
                  <span>Reps</span>
                  <span>RIR</span>
                </div>
                {exerciseSets.map((setData, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-[2rem_1fr_1fr_1fr] gap-2 items-center"
                  >
                    <span className="text-slate-500 text-sm text-center">
                      {i + 1}
                    </span>
                    <input
                      type="number"
                      inputMode="decimal"
                      placeholder="lbs"
                      value={setData.weight}
                      onChange={(e) =>
                        updateSet(exercise.name, i, "weight", e.target.value)
                      }
                      className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="number"
                      inputMode="numeric"
                      placeholder="reps"
                      value={setData.reps}
                      onChange={(e) =>
                        updateSet(exercise.name, i, "reps", e.target.value)
                      }
                      className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                    <select
                      value={setData.rir}
                      onChange={(e) =>
                        updateSet(exercise.name, i, "rir", e.target.value)
                      }
                      className="bg-slate-700 border border-slate-600 rounded-lg px-2 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                    >
                      <option value="0">0</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-slate-900 border-t border-slate-800">
        <button
          onClick={handleFinish}
          disabled={saving}
          className="w-full bg-blue-600 text-white font-semibold py-3.5 rounded-xl active:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? "Saving..." : "Finish Workout"}
        </button>
      </div>
    </div>
  );
}
