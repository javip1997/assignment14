import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/register', form);
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (error) {
      setErr(error.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="center-container">
      <div className="auth-card">
        <h3>Register</h3>
        {err && <p className="error-text">{err}</p>}
        <form onSubmit={submit}>
          <input name="name" className="auth-input" placeholder="Full name" value={form.name} onChange={handle} />
          <input name="email" className="auth-input" placeholder="Email" value={form.email} onChange={handle} />
          <input name="password" className="auth-input" type="password" placeholder="Password" value={form.password} onChange={handle} />
          <button className="auth-btn" type="submit">Register</button>
        </form>
      </div>
    </div>
  );
}
