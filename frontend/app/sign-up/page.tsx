"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { faker } from "@faker-js/faker";

export default function SignUp() {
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

  function fillTestData() {
    const form = document.querySelector("form");

    if (!form) return;

    (form.elements.namedItem("firstName") as HTMLInputElement).value =
      faker.person.firstName();

    (form.elements.namedItem("lastName") as HTMLInputElement).value =
      faker.person.lastName();

    (form.elements.namedItem("dateOfBirth") as HTMLInputElement).value =
      "2000-05-15";

    (form.elements.namedItem("phoneNumber") as HTMLInputElement).value =
      `+3712${faker.string.numeric(7)}`;

    (form.elements.namedItem("email") as HTMLInputElement).value =
      faker.internet.email();

    (form.elements.namedItem("password") as HTMLInputElement).value =
      "Test123456!";
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const form = new FormData(e.currentTarget);

      const res = await fetch("http://localhost:4000/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: form.get("firstName"),
          lastName: form.get("lastName"),
          dateOfBirth: form.get("dateOfBirth"),
          phoneNumber: form.get("phoneNumber"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Signup failed");
        return;
      }

      router.push("/log-in");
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
              name="firstName"
              placeholder="First Name"
              required
              className="m-3"
            />
            <Input
              name="lastName"
              placeholder="Last Name"
              required
              className="m-3"
            />
            <Input
              name="dateOfBirth"
              type="date"
              placeholder="Date Of Birth"
              required
              className="m-3"
            />
            <Input
              name="phoneNumber"
              type="tel"
              placeholder="Phone Number"
              required
              className="m-3"
            />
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
                {isLoading ? "Signing up..." : "Sign up"}
              </Button>

              <Button type="button" variant="outline" onClick={fillTestData}>
                Fill test data
              </Button>
            </div>
            {error && <p className="text-red-500 text-center">{error}</p>}
          </form>
        </div>
      </div>
    </>
  );
}
