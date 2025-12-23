const { DataTypes } = require('sequelize');
const { sequelize, redisClient } = require('./db');

const Booking = sequelize.define('Booking', {
  bookingId: { type: DataTypes.STRING, primaryKey: true },
  showId: { type: DataTypes.STRING, allowNull: false },
  seatId: { type: DataTypes.STRING, allowNull: false },
  bookedBy: { type: DataTypes.STRING, allowNull: false },
  bookedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'bookings', timestamps: false });

const redisKey = (showId, seatId) => `seat:${showId}:${seatId}`;

const holdSeat = async (showId, seatId, user) => {
  const exists = await Booking.findOne({ where: { showId, seatId } });
  if (exists) throw new Error('Seat already booked');

  const locked = await redisClient.set(redisKey(showId, seatId), user, { NX: true, EX: 60 });
  if (!locked) throw new Error('Seat already locked');
};

const confirmSeat = async (showId, seatId, user) => {
  const lockedBy = await redisClient.get(redisKey(showId, seatId));
  if (!lockedBy || lockedBy !== user) throw new Error('Seat lock expired');

  const bookingId = 'BMS-' + Date.now();
  await Booking.create({ bookingId, showId, seatId, bookedBy: user });
  await redisClient.del(redisKey(showId, seatId));
  return bookingId;
};

const cancelHold = async (showId, seatId, user) => {
  const lockedBy = await redisClient.get(redisKey(showId, seatId));
  if (lockedBy === user) await redisClient.del(redisKey(showId, seatId));
};

const getSeatStatus = async (showId) => {
  const result = {};
  for (let i = 1; i <= 30; i++) {
    const seat = 'A' + i;
    const booked = await Booking.findOne({ where: { showId, seatId: seat } });
    const locked = await redisClient.exists(redisKey(showId, seat));
    if (booked) result[seat] = 'BOOKED';
    else if (locked) result[seat] = 'LOCKED';
    else result[seat] = 'AVAILABLE';
  }
  return result;
};

module.exports = { Booking, holdSeat, confirmSeat, cancelHold, getSeatStatus };
