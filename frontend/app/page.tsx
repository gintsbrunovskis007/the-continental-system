import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <div>
        <div>
          <Button>
            <Link href="/sign-up">Sign Up</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
