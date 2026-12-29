"use client";

import React, { useState } from "react";
import { CheckCircle2, Trash2 } from "lucide-react";
import { useProjectsStore } from "@/store/projectsStore";

export function ClearLocalDataButton() {
  const clearAll = useProjectsStore((s) => s.clearAll);
  const [cleared, setCleared] = useState(false);

  const handleClear = () => {
    clearAll();
    try {
      window.localStorage.removeItem("kaptions_theme");
      window.localStorage.removeItem("kaptions_cookie_consent_v1");
      window.localStorage.removeItem("kaptions_template_favs_v1");
      window.localStorage.removeItem("kaptions_custom_look_presets_v1");
    } catch {
      // ignore storage errors
    }
    setCleared(true);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleClear}
        data-testid="clear-local-data-button"
        className="inline-flex items-center gap-2 rounded-[12px] border border-red-500/40 bg-red-500/10 px-4 py-2 text-[14px] font-medium text-red-500 hover:bg-red-500/20"
      >
        <Trash2 className="h-4 w-4" />
        Clear Saved Projects &amp; Browser Preferences
      </button>
      {cleared && (
        <span className="inline-flex items-center gap-1.5 text-[13px] text-emerald-600">
          <CheckCircle2 className="h-4 w-4" />
          All local browser data cleared
        </span>
      )}
    </div>
  );
}
