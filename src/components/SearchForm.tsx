"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export function SearchForm() {
  const [city, setCity] = useState("");
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = city.trim();
    if (trimmed) router.push(`/${encodeURIComponent(trimmed)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full max-w-md">
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Enter a city..."
        className="flex-1 px-4 py-2 rounded bg-sw-gray border border-sw-gold/30 text-white
                   placeholder-gray-500 focus:outline-none focus:border-sw-gold"
      />
      <button
        type="submit"
        className="px-5 py-2 bg-sw-gold text-black font-bold rounded
                   hover:bg-yellow-300 transition-colors disabled:opacity-50"
        disabled={!city.trim()}
      >
        Search
      </button>
    </form>
  );
}
