import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="h-16 border-b flex items-center justify-between px-8">

      <Link
        to="/"
        className="text-2xl font-bold text-blue-600"
      >
        BizPilot
      </Link>

      <div className="flex gap-6">
        <a href="#features">Features</a>
        <a href="#pricing">Pricing</a>
        <a href="#docs">Docs</a>
      </div>

      <Link
        to="/login"
        className="rounded-lg bg-blue-600 px-4 py-2 text-white"
      >
        Start Free
      </Link>

    </nav>
  );
}