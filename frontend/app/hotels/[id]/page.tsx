"use client";

import { useParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";

function HotelContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [hotel, setHotel] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState(0);
  const [showReservation, setShowReservation] = useState(false);
  const [guestCount, setGuestCount] = useState(1);
  const [availableRooms, setAvailableRooms] = useState<any[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [isReserving, setIsReserving] = useState(false);
  const [reservations, setReservations] = useState<any[]>([]);

  function handleShowReservation() {
    setShowReservation((prev) => !prev);
  }

  useEffect(() => {
    async function fetchData() {
      const token = localStorage.getItem("token");

      try {
        const [userRes, hotelRes, roomTypesRes, reservationsRes] =
          await Promise.all([
            fetch("http://localhost:4000/api/users/me", {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }),

            fetch(`http://localhost:4000/api/hotels/${id}`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }),

            fetch("http://localhost:4000/api/room-types", {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }),

            fetch("http://localhost:4000/api/reservations", {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }),
          ]);

        if (userRes.status === 401) {
          router.push("/");
          return;
        }

        if (hotelRes.status === 404) {
          router.push("/");
          return;
        }

        if (!userRes.ok || !hotelRes.ok || !roomTypesRes.ok) {
          throw new Error("Failed to fetch data");
        }

        const [userData, hotelData, roomTypesData, reservationsData] =
          await Promise.all([
            userRes.json(),
            hotelRes.json(),
            roomTypesRes.json(),
            reservationsRes.json(),
          ]);

        setUser(userData);
        setHotel(hotelData);
        setRoomTypes(roomTypesData);
        setReservations(reservationsData);
        console.log(reservationsData);
      } catch (error) {
        console.error(error);
      }
    }

    fetchData();
  }, [id, router]);

  async function handleCheckRoomAvailabilitySubmit(
    e: React.FormEvent<HTMLFormElement>,
  ) {
    e.preventDefault();
    setSelectedRoom(null);
    setAvailableRooms([]);

    if (!hotel) return;

    if (!checkInDate || !checkOutDate) {
      return;
    }

    if (new Date(checkOutDate) <= new Date(checkInDate)) {
      return;
    }

    const params = new URLSearchParams({
      city: String(hotel.city),
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests: guestCount,
    });

    try {
      const res = await fetch(
        `http://localhost:4000/api/rooms/availability?${params.toString()}`,
      );

      if (!res.ok) {
        throw new Error("Failed to fetch available rooms");
      }

      const data = await res.json();

      setAvailableRooms(data);
    } catch (error) {
      console.error(error);
    }
  }

  async function handleConfirmReservation() {
    if (!user || !selectedRoom) return;

    try {
      setIsReserving(true);

      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:4000/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          checkIn: checkInDate,
          checkOut: checkOutDate,
          userId: user.id,
          roomId: selectedRoom.id,
          hotelServiceIds: [],
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to create reservation");
      }

      const data = await res.json();
      window.location.href = "/";
    } catch (error) {
      console.error(error);
    } finally {
      setIsReserving(false);
    }
  }

  function calculateNights(checkIn: string, checkOut: string) {
    if (!checkIn || !checkOut) return 0;

    const start = new Date(`${checkIn}T00:00:00Z`);
    const end = new Date(`${checkOut}T00:00:00Z`);

    const difference = end.getTime() - start.getTime();

    return difference / (1000 * 60 * 60 * 24);
  }

  const totalNights = calculateNights(checkInDate, checkOutDate);

  const roomPrice = selectedRoom
    ? Number(selectedRoom.roomType.basePrice) +
      Number(selectedRoom.priceAdjustment)
    : 0;

  const totalPrice = totalNights * roomPrice;

  function calculateRoomPrice(room: any) {
    return Number(room.roomType.basePrice) + Number(room.priceAdjustment);
  }

  return (
    <>
      <div>
        <div>
          <Button>
            <Link href="/">Home</Link>
          </Button>
        </div>
        <div>
          {hotel ? (
            <h1 className="text-white text-5xl m-3">{hotel.name}</h1>
          ) : (
            <h1>Loading hotel...</h1>
          )}
        </div>
        <div>
          {user ? (
            <h1 className="text-white text-5xl m-3">
              Welcome,
              <strong className="text-amber-300"> {user.firstName}!</strong>
            </h1>
          ) : (
            <h1>Loading user...</h1>
          )}
        </div>

        {showReservation ? (
          <div className="w-[50%]">
            <Button onClick={handleShowReservation}>
              Cancel new reservation
            </Button>
            <form
              onSubmit={handleCheckRoomAvailabilitySubmit}
              className="bg-white border-3 border-black p-3 m-3"
            >
              <div className="m-3 w-[50%]">
                <label htmlFor="checkIn">Check In</label>
                <Input
                  id="checkIn"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  name="checkIn"
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="m-3 w-[50%]">
                <label htmlFor="checkOut">Check Out</label>
                <Input
                  id="checkOut"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  name="checkOut"
                  type="date"
                  min={checkInDate}
                  required
                />
              </div>

              <div className="m-5">
                <label htmlFor="guestCount">Guest Count</label>
                <select
                  name="guestCount"
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                  <option value="6">6</option>
                </select>
              </div>
              <div>
                <Button type="submit">Check room availability</Button>
              </div>
            </form>

            <div className="bg-white m-3 p-3">
              <h1>Available rooms</h1>

              <ul>
                {availableRooms.length > 0 ? (
                  availableRooms.map((room, index) => (
                    <li key={room.id ?? index}>
                      <label>
                        <input
                          type="radio"
                          name="selectedRoom"
                          value={room.id}
                          checked={selectedRoom?.id === room.id}
                          onChange={() => setSelectedRoom(room)}
                        />
                        {room.number} | {room.roomType.name} |
                        {calculateRoomPrice(room).toFixed(2)}$ per night
                      </label>
                    </li>
                  ))
                ) : (
                  <li>No available rooms found.</li>
                )}
              </ul>
            </div>
            <div className="bg-white m-5 p-5">
              <h1>Reservation Information</h1>

              {selectedRoom ? (
                <>
                  <p>Room Number: {selectedRoom.number}</p>
                  <p>Room Price: {roomPrice.toFixed(2)}$</p>
                  <p>Total Nights: {totalNights}</p>
                  <p>Total Price: {totalPrice.toFixed(2)}$</p>

                  <Button
                    onClick={handleConfirmReservation}
                    disabled={isReserving}
                  >
                    {isReserving ? "Reserving..." : "Confirm Reservation"}
                  </Button>
                </>
              ) : (
                <p>Please select a room first.</p>
              )}
            </div>
          </div>
        ) : (
          <Button onClick={handleShowReservation}>New Reservation</Button>
        )}

        <div className="bg-white m-3 p-3">
          <ul>
            {reservations.length > 0 ? (
              reservations.map((reservation) => (
                <li key={reservation.id}>
                  {reservation.checkIn} - {reservation.checkOut} |
                  {reservation.totalPrice} | {reservation.reservationStatus}
                </li>
              ))
            ) : (
              <p>No available reservations!</p>
            )}
          </ul>
        </div>
      </div>
    </>
  );
}

export default function HotelPage() {
  return (
    <Suspense fallback={<h1>Loading hotel...</h1>}>
      <HotelContent />
    </Suspense>
  );
}
