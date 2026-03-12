import { useLocation, Link } from "react-router-dom";

export default function Complete() {
  const { state } = useLocation();
  const setsLogged = state?.setsLogged ?? 0;
  const dayName = state?.dayName ?? "Workout";

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center px-4">
      <div className="text-center">
        <div className="text-5xl mb-4">&#x2705;</div>
        <h1 className="text-2xl font-bold text-slate-100 mb-2">
          Workout Saved!
        </h1>
        <p className="text-slate-400 mb-1">{dayName}</p>
        <p className="text-slate-500 text-sm mb-8">
          {setsLogged} sets logged
        </p>
        <Link
          to="/"
          className="inline-block bg-blue-600 text-white font-semibold px-8 py-3.5 rounded-xl active:bg-blue-700 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
