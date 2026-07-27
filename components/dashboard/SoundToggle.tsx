"use client";

import { Volume2, VolumeX } from "lucide-react";
import { soundEngine } from "@/lib/sound";

export function SoundToggle({
  enabled,
  onChange,
}: {
  enabled: boolean;
  onChange: (v: boolean) => void;
}) {
  const toggle = () => {
    const next = !enabled;
    soundEngine.unlock(); // must run inside this click to satisfy autoplay policy
    soundEngine.setEnabled(next);
    if (next) soundEngine.play("orderAccepted");
    onChange(next);
  };

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-2 bg-ink-700 border border-ink-600 text-cream text-xs font-medium rounded-full px-3.5 py-2"
    >
      {enabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
      Notification Sounds: {enabled ? "ON" : "OFF"}
    </button>
  );
}
