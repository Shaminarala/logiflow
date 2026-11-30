import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { PackageCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('manager@logiflow.test');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <PackageCheck size={38} />
          <div>
            <h1>LogiFlow</h1>
            <p>Indian Bike Delivery Management System</p>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <label>Email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required /></label>
          <label>Password<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required /></label>
          {error && <p className="form-error">{error}</p>}
          <button disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <Link className="login-landing-link" to="/landing">View interactive project landing page</Link>
        <small>Use seeded demo credentials only for local college demonstration.</small>
      </section>
    </main>
  );
}

