import { Link, useLocation } from "react-router-dom";

export default function NavBar() {
  const { pathname } = useLocation();

  const links = [
    { to: "/", label: "Home" },
    { to: "/history", label: "History" },
    { to: "/progress", label: "Progress" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-800 border-t border-slate-700 flex z-50">
      {links.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${
            pathname === link.to
              ? "text-blue-400"
              : "text-slate-400 active:text-slate-200"
          }`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
