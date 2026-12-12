"use client";

import { useParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";

function HotelContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [hotel, setHotel] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function fetchUser() {
      const token = localStorage.getItem("token");

      const res = await fetch(`http://localhost:4000/api/users/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        router.push("/");
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    }

    async function fetchHotel() {
      const token = localStorage.getItem("token");

      const res = await fetch(`http://localhost:4000/api/hotels/${id}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 404) {
        router.push("/");
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setHotel(data);
      }
    }

    fetchUser();
    fetchHotel();
  }, [id]);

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
