import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="unavailable">
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist or has been moved.</p>
      <Link className="primary-button" to="/admin">
        Open dashboard
      </Link>
    </main>
  );
}