import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [err, setErr] = useState(null);

  // form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');

  // NEW: store editId properly
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    fetchCustomers();
  }, [token]);

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/customers');
      setCustomers(res.data);
    } catch (e) {
      setErr('Could not load customers');
    }
  };

  // Handle Save (both add + edit)
  const saveCustomer = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        // UPDATE existing customer
        const res = await api.put(`/customers/${editId}`, {
          name, email, phone, company, notes
        });

        setCustomers(customers.map(c => c._id === editId ? res.data : c));
        setEditId(null); // exit edit mode

      } else {
        // CREATE new customer
        const res = await api.post('/customers', {
          name, email, phone, company, notes
        });
        setCustomers([res.data, ...customers]);
      }

      // reset form
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setNotes('');

    } catch (e) {
      setErr('Save failed');
    }
  };

  // Start editing existing customer
  const toggleEdit = (c) => {
    setEditId(c._id);
    setName(c.name);
    setEmail(c.email || '');
    setPhone(c.phone || '');
    setCompany(c.company || '');
    setNotes(c.notes || '');
  };

  const deleteCustomer = async (id) => {
    try {
      await api.delete(`/customers/${id}`);
      setCustomers(customers.filter(c => c._id !== id));
    } catch (e) {
      setErr('Delete failed');
    }
  };

  return (
    <div className="dashboard-wrapper">
      <h2 className="dashboard-title">CRM Dashboard</h2>
      <p className="welcome">Welcome, {user?.name}</p>

      {err && <p className="error">{err}</p>}

      <form onSubmit={saveCustomer} className="add-customer-form">
        <h3>{editId ? "Edit Customer" : "Add New Customer"}</h3>

        <input className="input-box" placeholder="Name *" value={name} onChange={e=>setName(e.target.value)} required />
        <input className="input-box" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="input-box" placeholder="Phone" value={phone} onChange={e=>setPhone(e.target.value)} />
        <input className="input-box" placeholder="Company" value={company} onChange={e=>setCompany(e.target.value)} />
        <input className="input-box" placeholder="Notes" value={notes} onChange={e=>setNotes(e.target.value)} />

        <button className="save-btn" type="submit">
          {editId ? "Update Customer" : "Save Customer"}
        </button>

        {editId && (
          <button
            type="button"
            className="btn btn-delete"
            style={{ marginTop: "10px" }}
            onClick={() => {
              setEditId(null);
              setName('');
              setEmail('');
              setPhone('');
              setCompany('');
              setNotes('');
            }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      <div style={{ marginTop:20 }}>
        {customers.length === 0 ? (
          <p>No customers</p>
        ) : (
          customers.map(c => (
            <div className="task-card" key={c._id}>
              <div>
                <div className="task-title">{c.name}</div>
                <div className="task-desc">{c.company} • {c.email}</div>
              </div>
              <div className="task-buttons">
                <button className="btn btn-complete" onClick={()=>toggleEdit(c)}>Edit</button>
                <button className="btn btn-delete" onClick={()=>deleteCustomer(c._id)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
