"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { classifyDevice, collectBrowserSignals, isForcedDesktop } from "@/src/device/detect";
import BootScreen from "@/src/ui/BootScreen";

// Only fetched once the device is confirmed to be a desktop or laptop.
const Game = dynamic(() => import("@/src/game/Game"), { ssr: false, loading: () => <BootScreen label="Preparing the village…" /> });
const Compat = dynamic(() => import("@/src/compat/Compat"), { ssr: false, loading: () => <BootScreen /> });

type Gate = "checking" | "desktop" | "unsupported";

export default function GateClient() {
  const [gate, setGate] = useState<Gate>("checking");

  useEffect(() => {
    const forced = isForcedDesktop(window.location.search);
    const verdict = classifyDevice(collectBrowserSignals());
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off device check after mount
    setGate(forced || verdict.device === "desktop" ? "desktop" : "unsupported");
    document.documentElement.dataset.device = verdict.device;
  }, []);

  if (gate === "checking") return <BootScreen />;
  if (gate === "unsupported") return <Compat />;
  return <Game />;
}
