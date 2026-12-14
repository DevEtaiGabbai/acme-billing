"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function CustomerSearch({ initial }: { initial: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  useEffect(() => {
    const timer = setTimeout(() => {
      const query = value.trim();
      router.replace(query ? `/customers?q=${encodeURIComponent(query)}` : "/customers");
    }, 200);
    return () => clearTimeout(timer);
  }, [value, router]);

  return (
    <input
      type="search"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      placeholder="Search customers"
      className="w-72 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-[13px] outline-none placeholder:text-zinc-400 focus:border-zinc-400"
    />
  );
}
