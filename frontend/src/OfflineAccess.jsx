import { useState } from "react";
import { clearRecentSearches, emergencyNumbers, readRecentSearches } from "./services/offlineSearch";

export default function OfflineAccess() {
  const [searches, setSearches] = useState(readRecentSearches);
  const [clearError, setClearError] = useState(false);

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-6 p-5 sm:p-8">
      <header className="space-y-2">
        <a className="font-semibold text-teal-800 underline" href="/">NearCare home</a>
        <h1 className="text-3xl font-bold text-slate-900">Offline access</h1>
      </header>
      <section className="rounded-xl border border-red-200 bg-red-50 p-4">
        <h2 className="text-lg font-bold text-red-950">Emergency phone numbers</h2>
        <div className="mt-3 flex gap-3">
          {emergencyNumbers.map((number) => (
            <a key={number} href={`tel:${number}`} className="rounded-lg bg-red-800 px-4 py-2 font-bold text-white">
              Call {number}
            </a>
          ))}
        </div>
      </section>
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Recent medicine searches</h2>
          {searches.length > 0 && (
            <button type="button" className="font-semibold text-teal-800 underline" onClick={() => {
              if (clearRecentSearches()) {
                setSearches([]);
                setClearError(false);
              } else {
                setClearError(true);
              }
            }}>Clear saved searches</button>
          )}
        </div>
        {clearError && <p role="alert">Saved searches could not be cleared.</p>}
        {searches.length === 0 && <p>Search for a medicine online to save results on this device.</p>}
        {searches.length > 0 && <p>Results show availability at the time of the search. Contact the pharmacy to confirm current stock.</p>}
        {searches.map(({ query, savedAt, results }) => (
          <article key={query} className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="font-bold">{query}</h3>
            <p className="text-sm text-slate-600">
              Saved <time dateTime={new Date(savedAt).toISOString()}>{new Date(savedAt).toLocaleString()}</time>
            </p>
            {results.length === 0 ? <p className="mt-2">No matches were found.</p> : (
              <ul className="mt-2 divide-y divide-slate-200">
                {results.map((place, index) => (
                  <li key={index} className="py-2">
                    <p className="font-semibold">{place.name}</p>
                    <p>{[place.medicine, place.dosage, place.type].filter(Boolean).join(" · ")}</p>
                    <p className="text-sm text-slate-600">{place.address}</p>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}

