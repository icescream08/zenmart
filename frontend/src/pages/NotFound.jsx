import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="container-app py-20 text-center">
      <div className="text-6xl mb-4">🛍️</div>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-gray-500 mt-1">The page you were looking for doesn't exist.</p>
      <Link to="/" className="btn-primary mt-6 inline-flex">Back to home</Link>
    </div>
  );
}
