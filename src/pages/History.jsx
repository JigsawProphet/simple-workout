import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { formatDate } from "../lib/helpers";
import NavBar from "../components/NavBar";

export default function History() {
  const [workouts, setWorkouts] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [setDetails, setSetDetails] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWorkouts() {
      const { data } = await supabase
        .from("workouts")
        .select("id, day_name, performed_at")
        .order("performed_at", { ascending: false });

      if (data) {
        // Get set counts
        const { data: counts } = await supabase
          .from("sets")
          .select("workout_id");

        const countMap = {};
        if (counts) {
          for (const row of counts) {
            countMap[row.workout_id] = (countMap[row.workout_id] || 0) + 1;
          }
        }

        setWorkouts(
          data.map((w) => ({ ...w, setCount: countMap[w.id] || 0 }))
        );
      }
      setLoading(false);
    }

    fetchWorkouts();
  }, []);

  async function toggleExpand(workoutId) {
    if (expanded === workoutId) {
      setExpanded(null);
      return;
    }

    setExpanded(workoutId);

    if (!setDetails[workoutId]) {
      const { data } = await supabase
        .from("sets")
        .select("exercise_name, set_number, weight, reps, rir")
        .eq("workout_id", workoutId)
        .order("exercise_name")
        .order("set_number");

      if (data) {
        setSetDetails((prev) => ({ ...prev, [workoutId]: data }));
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      <header className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-slate-100">History</h1>
      </header>

      <div className="px-4 space-y-2">
        {loading && <p className="text-slate-500 text-sm">Loading...</p>}
        {!loading && workouts.length === 0 && (
          <p className="text-slate-500 text-sm">No workouts yet.</p>
        )}
        {workouts.map((w) => (
          <div key={w.id}>
            <button
              onClick={() => toggleExpand(w.id)}
              className="w-full bg-slate-800 rounded-xl p-4 border border-slate-700 text-left active:bg-slate-700 transition-colors"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-slate-100 text-sm">
                    {w.day_name}
                  </h3>
                  <p className="text-slate-500 text-xs mt-1">
                    {formatDate(w.performed_at)} &middot; {w.setCount} sets
                  </p>
                </div>
                <span className="text-slate-500">
                  {expanded === w.id ? "▾" : "▸"}
                </span>
              </div>
            </button>

            {expanded === w.id && setDetails[w.id] && (
              <div className="bg-slate-800/50 rounded-b-xl px-4 pb-3 -mt-1 border-x border-b border-slate-700">
                {(() => {
                  const byExercise = {};
                  for (const s of setDetails[w.id]) {
                    if (!byExercise[s.exercise_name])
                      byExercise[s.exercise_name] = [];
                    byExercise[s.exercise_name].push(s);
                  }

                  return Object.entries(byExercise).map(
                    ([name, sets]) => (
                      <div key={name} className="mt-2">
                        <p className="text-slate-300 text-xs font-medium">
                          {name}
                        </p>
                        <div className="text-slate-500 text-xs mt-0.5">
                          {sets.map((s) => (
                            <span key={s.set_number} className="mr-3">
                              {s.weight}×{s.reps}{" "}
                              <span className="text-slate-600">
                                @{s.rir}RIR
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )
                  );
                })()}
              </div>
            )}
          </div>
        ))}
      </div>

      <NavBar />
    </div>
  );
}
