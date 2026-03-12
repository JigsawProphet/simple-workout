import { useEffect, useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { PROGRAM } from "../lib/program";
import { supabase } from "../lib/supabase";
import { formatDateShort } from "../lib/helpers";
import NavBar from "../components/NavBar";

export default function Progress() {
  const allExercises = useMemo(() => {
    const names = new Set();
    for (const day of PROGRAM) {
      for (const ex of day.exercises) {
        names.add(ex.name);
      }
    }
    return [...names].sort();
  }, []);

  const [selected, setSelected] = useState(allExercises[0]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selected) return;

    async function fetchProgress() {
      setLoading(true);
      const { data } = await supabase
        .from("sets")
        .select("weight, reps, created_at")
        .eq("exercise_name", selected)
        .eq("set_number", 1)
        .order("created_at", { ascending: true });

      if (data) {
        setChartData(
          data.map((d) => ({
            date: formatDateShort(d.created_at),
            weight: d.weight,
            reps: d.reps,
          }))
        );
      }
      setLoading(false);
    }

    fetchProgress();
  }, [selected]);

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      <header className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-slate-100">Progress</h1>
      </header>

      <div className="px-4">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-blue-500 mb-4"
        >
          {allExercises.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        {loading && <p className="text-slate-500 text-sm">Loading...</p>}

        {!loading && chartData.length === 0 && (
          <p className="text-slate-500 text-sm">
            No data yet for this exercise.
          </p>
        )}

        {!loading && chartData.length > 0 && (
          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
            <h3 className="text-sm text-slate-400 mb-3">
              Weight (Set 1) over time
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  stroke="#475569"
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  stroke="#475569"
                  domain={["dataMin - 5", "dataMax + 5"]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  labelStyle={{ color: "#94a3b8" }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: "#3b82f6", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <NavBar />
    </div>
  );
}
