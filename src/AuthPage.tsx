import { useState } from 'react';
import { login, register } from './api';

export default function AuthPage({ onLogin }: { onLogin: (name: string) => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = isRegister
        ? await register(name, email, password)
        : await login(email, password);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', res.data.name);
      onLogin(res.data.name);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>{isRegister ? 'Register' : 'Login'}</h2>
        {error && <div className="auth-error">{error}</div>}
        {isRegister && (
          <input required placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
        )}
        <input required type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input required type="password" placeholder="Password (min 6 chars)" minLength={6}
               value={password} onChange={e => setPassword(e.target.value)} />
        <button type="submit" className="btn-add">{isRegister ? 'Register' : 'Login'}</button>
        <p className="auth-toggle">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <span onClick={() => { setIsRegister(!isRegister); setError(''); }}>
            {isRegister ? 'Login' : 'Register'}
          </span>
        </p>
      </form>
    </div>
  );
}
