"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [hotels, setHotels] = useState<any[]>([]);

  useEffect(() => {
    async function getUser() {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:4000/api/users/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    }

    async function getHotels() {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:4000/api/hotels", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setHotels(data);
        console.log(data);
      }
    }

    getUser();
    getHotels();
  }, []);

  function handleLogOut() {
    localStorage.removeItem("token");
    router.push("/");
    window.location.href = "/";
  }

  return (
    <>
      <div>
        <div>
          {user ? (
            <Button onClick={handleLogOut}>Log Out</Button>
          ) : (
            <>
              <Button>
                <Link href="/sign-up">Sign Up</Link>
              </Button>

              <Button>
                <Link href="/log-in">Log In</Link>
              </Button>
            </>
          )}
        </div>
        <div>
          <div className="text-white font-bold text-5xl">
            {user ? (
              <>
                <h1>Welcome, {user?.firstName || "XXX"}!</h1>

                {hotels.map((hotel) => (
                  <Button key={hotel.id}>
                    <Link href={`/hotels/${hotel.id}`}>{hotel.name}</Link>
                  </Button>
                ))}
              </>
            ) : (
              <h1>The Continental</h1>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
