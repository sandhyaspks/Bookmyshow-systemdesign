const express = require('express');
const http = require('http');
const cors = require('cors');
const bodyParser = require('body-parser');

const { holdSeat, confirmSeat, cancelHold, getSeatStatus } = require('./booking');
const { createShow } = require('./showService');
const { setIo } = require('./socket');
const { initSubscriber } = require('./redisSubscriber'); // updated

const app = express();
app.use(cors());
app.use(bodyParser.json());

const server = http.createServer(app);
const io = setIo(server);

// Initialize subscriber AFTER io is ready
initSubscriber(io);

// ---- rest of API routes ----

app.post('/api/show/new', (req, res) => {
  try {
    const show = createShow();
    res.send(show);
  } catch {
    res.status(500).send({ error: 'Error creating show' });
  }
});

// Hold seat
app.post('/api/seats/hold', async (req, res) => {
  try {
    const { showId, seatId, user } = req.body;
    await holdSeat(showId, seatId, user);
    const status = await getSeatStatus(showId);
    io.emit(`update-${showId}`, status);
    res.send({ status: `Seat ${seatId} LOCKED for ${user}` });
  } catch (err) {
    res.status(400).send({ error: err.message });
  }
});

// Confirm seat
app.post('/api/seats/confirm', async (req, res) => {
  try {
    const { showId, seatId, user } = req.body;
    const bookingId = await confirmSeat(showId, seatId, user);
    const status = await getSeatStatus(showId);
    io.emit(`update-${showId}`, status);
    res.send({ bookingId, status: `Seat ${seatId} BOOKED by ${user}` });
  } catch (err) {
    res.status(400).send({ error: err.message });
  }
});

// Cancel hold
app.post('/api/seats/cancel', async (req, res) => {
  try {
    const { showId, seatId, user } = req.body;
    await cancelHold(showId, seatId, user);
    const status = await getSeatStatus(showId);
    io.emit(`update-${showId}`, status);
    res.send({ status: `Hold on seat ${seatId} cancelled` });
  } catch (err) {
    res.status(400).send({ error: err.message });
  }
});

// Seat snapshot
app.get('/api/seats/status/:showId', async (req, res) => {
  try {
    const status = await getSeatStatus(req.params.showId);
    res.send(status);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});

server.listen(3000, () => console.log('Server running on port 3000'));
