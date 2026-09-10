import Link from "next/link";
import Image from "next/image";

export default function header() {
    return (
        <header className="flex items-center justify-between border-solid border-b-2 border-zinc-950 px-4 py-4">
            <Link href="/">
              <Image src="/next.svg" alt="" width={89} height={18} priority />
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium">
              <Link href="/">Home</Link>
              <Link href="/rooms">Rooms</Link>
            </nav>
          </header>
    )
}