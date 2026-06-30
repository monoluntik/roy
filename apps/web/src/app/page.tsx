"use client";

import { AppRoot } from "../components/AppRoot";
import { AppProvider } from "../lib/AppContext";

export default function Page() {
  return (
    <AppProvider>
      <AppRoot />
    </AppProvider>
  );
}
