const Booking = require('./booking');
const { redisClient } = require('./db');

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

module.exports = { holdSeat, confirmSeat, getSeatStatus };
