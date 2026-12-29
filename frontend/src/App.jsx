import { useState } from "react";
import Trips from "./Trips.jsx";
import NewTrip from "./NewTrip.jsx";
import Campsites from "./Campsites.jsx";

const TABS = [
  { id: "trips", label: "Trips" },
  { id: "new", label: "Add trip" },
  { id: "campsites", label: "Nearest campsites" },
];

export default function App() {
  const [tab, setTab] = useState("trips");

  return (
    <div className="app">
      <header>
        <h1>Trip App</h1>
        <nav>
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              className={tab === id ? "tab active" : "tab"}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {tab === "trips" && <Trips />}
        {tab === "new" && <NewTrip onCreated={() => setTab("trips")} />}
        {tab === "campsites" && <Campsites />}
      </main>
    </div>
  );
}
