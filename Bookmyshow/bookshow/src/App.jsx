import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import './App.css';

const socket = io('http://localhost:3000');

function App() {
  const [showId, setShowId] = useState('');
  const [seat, setSeat] = useState('A1');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [allSeats, setAllSeats] = useState({});

  const createShow = async () => {
    try {
      const res = await axios.post('http://localhost:3000/api/show/new');
      setShowId(res.data.showId);
      setAllSeats(res.data.seats);
      setStatus('New show created');
    } catch { setStatus('Error creating show'); }
  };

  const loadShow = async () => {
    if (!showId) return;
    try {
      const res = await axios.get(`http://localhost:3000/api/seats/status/${showId}`);
      setAllSeats(res.data);
      setStatus(`Loaded show ${showId}`);
    } catch { setStatus('Invalid Show ID or network error'); }
  };

  const holdSeatFn = async () => {
    if (!showId || !seat || !name) return;
    try {
      const res = await axios.post('http://localhost:3000/api/seats/hold', { showId, seatId: seat, user: name });
      setStatus(res.data.status);
      const snapshot = await axios.get(`http://localhost:3000/api/seats/status/${showId}`);
      setAllSeats(snapshot.data);
    } catch (err) { setStatus(err.response?.data?.error || err.message); }
  };

  const confirmSeatFn = async () => {
    if (!showId || !seat || !name) return;
    try {
      const res = await axios.post('http://localhost:3000/api/seats/confirm', { showId, seatId: seat, user: name });
      setBookingId(res.data.bookingId);
      setStatus(res.data.status);
      const snapshot = await axios.get(`http://localhost:3000/api/seats/status/${showId}`);
      setAllSeats(snapshot.data);
    } catch (err) { setStatus(err.response?.data?.error || err.message); }
  };

  const cancelHoldFn = async () => {
    if (!showId || !seat || !name) return;
    try {
      const res = await axios.post('http://localhost:3000/api/seats/cancel', { showId, seatId: seat, user: name });
      setStatus(res.data.status);
      const snapshot = await axios.get(`http://localhost:3000/api/seats/status/${showId}`);
      setAllSeats(snapshot.data);
    } catch (err) { setStatus(err.response?.data?.error || err.message); }
  };

  useEffect(() => {
    if (!showId) return;
    const handleUpdate = (data) => setAllSeats(data);
    socket.on(`update-${showId}`, handleUpdate);
    return () => socket.off(`update-${showId}`, handleUpdate);
  }, [showId]);

  return (
    <div className="App">
      <h1>Book My Show</h1>

      <div className="form-group">
        <label>Show ID:</label>
        <input type="text" value={showId} onChange={e => setShowId(e.target.value)} placeholder="Enter existing Show ID or create new" />
        <button onClick={createShow}>Create New Show</button>
        <button onClick={loadShow}>Load Show</button>
      </div>

      <div className="form-group">
        <label>Seat:</label>
        <select value={seat} onChange={e => setSeat(e.target.value)}>
          {Object.keys(allSeats).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="form-group">
        <label>Name:</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} />
      </div>

      <div className="buttons">
        <button onClick={holdSeatFn}>Checkout (Hold Seat)</button>
        <button onClick={confirmSeatFn}>Confirm</button>
        <button onClick={cancelHoldFn}>Cancel Hold</button>
      </div>

      <div className="status">
        <p>{status}</p>
        {bookingId && <p>Booking ID: {bookingId}</p>}
      </div>

      <h2>Seat Snapshot</h2>
      <div className="seats-grid">
        {Object.entries(allSeats).map(([seatId, seatStatus]) => (
          <div key={seatId} className={`seat ${seatStatus.toLowerCase()}`}>
            {seatId} <br /> {seatStatus}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
