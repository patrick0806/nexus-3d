"use client"

import Link from "next/link"

export function CheckoutHeader() {
  return (
    <header className="sticky top-0 z-20 w-full overflow-x-clip border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl min-w-0 items-center justify-between gap-2 px-4 sm:gap-6 sm:px-6">
        <Link
          href="/"
          className="shrink-0 font-display text-lg tracking-[.16em]"
        >
          GEEKNIZADO
        </Link>
      </div>
    </header>
  )
}
