const BASE_URL = "http://localhost:8080/api/seats";
const SHOW_ID = "demo-show-123";

export const getSeats = async () => {
  const res = await fetch(`${BASE_URL}/snapshot?showId=${SHOW_ID}`);
  return res.json();
};

export const checkoutSeat = async (seatId, user) => {
  const res = await fetch(
    `${BASE_URL}/checkout?showId=${SHOW_ID}&seatId=${seatId}&user=${user}`,
    { method: "POST" }
  );
  if (!res.ok) throw new Error("Checkout failed");
};

export const confirmSeat = async (seatId, user) => {
  const res = await fetch(
    `${BASE_URL}/confirm?showId=${SHOW_ID}&seatId=${seatId}&user=${user}`,
    { method: "POST" }
  );
  if (!res.ok) throw new Error("Confirm failed");
  return res.text(); // 🔥 bookingId
};
