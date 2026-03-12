import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PROGRAM } from "../lib/program";
import { supabase } from "../lib/supabase";
import { formatDateShort } from "../lib/helpers";
import NavBar from "../components/NavBar";

export default function Home() {
  const [lastPerformed, setLastPerformed] = useState({});

  useEffect(() => {
    async function fetchLastPerformed() {
      const { data } = await supabase
        .from("workouts")
        .select("day_name, performed_at")
        .order("performed_at", { ascending: false });

      if (!data) return;

      const map = {};
      for (const row of data) {
        if (!map[row.day_name]) {
          map[row.day_name] = row.performed_at;
        }
      }
      setLastPerformed(map);
    }

    fetchLastPerformed();
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      <header className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-slate-100">Workout Tracker</h1>
        <p className="text-slate-400 text-sm mt-1">4-Day Hypertrophy Program</p>
      </header>

      <div className="px-4 space-y-3">
        {PROGRAM.map((day) => (
          <Link
            key={day.id}
            to={`/workout/${day.id}`}
            className="block bg-slate-800 rounded-xl p-4 active:bg-slate-700 transition-colors border border-slate-700"
          >
            <div className="flex justify-between items-start">
              <div>
                <h2 className="font-semibold text-slate-100">{day.name}</h2>
                <p className="text-slate-400 text-sm mt-1">
                  {day.exercises.length} exercises
                </p>
              </div>
              <span className="text-slate-500 text-xl">&rsaquo;</span>
            </div>
            {lastPerformed[day.name] && (
              <p className="text-slate-500 text-xs mt-2">
                Last: {formatDateShort(lastPerformed[day.name])}
              </p>
            )}
          </Link>
        ))}
      </div>

      <NavBar />
    </div>
  );
}
