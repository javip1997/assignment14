import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (error) {
      setErr(error.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="center-container">
      <div className="auth-card">
        <h3>Login</h3>
        {err && <p className="error-text">{err}</p>}
        <form onSubmit={submit}>
          <input name="email" className="auth-input" placeholder="Email" value={form.email} onChange={handle} />
          <input name="password" className="auth-input" type="password" placeholder="Password" value={form.password} onChange={handle} />
          <button className="auth-btn" type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}
