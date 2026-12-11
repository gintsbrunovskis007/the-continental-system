"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export default function Login() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch("http://localhost:4000/api/users/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) router.replace("/");
    })();
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Invalid credentials");
        return;
      }

      localStorage.setItem("token", data.accessToken);
      router.push("/");
    } catch {
      setError("Could not connect to the server.");
    } finally {
      setIsLoading(false);
    }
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
          <form
            onSubmit={handleSubmit}
            className="bg-white border-3 border-black rounded-[20px] p-10 m-10"
          >
            <Input
              name="email"
              type="email"
              placeholder="Email"
              required
              className="m-3"
            />

            <Input
              name="password"
              type="password"
              placeholder="Password"
              required
              className="m-3"
            />

            <div className="flex justify-center">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Logging in..." : "Log in"}
              </Button>
            </div>

            {error && <p className="text-red-500 text-center">{error}</p>}
          </form>
        </div>
      </div>
    </>
  );
}
