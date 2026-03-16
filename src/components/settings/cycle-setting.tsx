"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { updateCycleStartDay } from "@/actions/settings";
import { getCycleLabel } from "@/lib/cycle";
import { Loader2, Check } from "lucide-react";

interface CycleSettingProps {
  currentDay: number;
}

export function CycleSetting({ currentDay }: CycleSettingProps) {
  const router = useRouter();
  const [day, setDay] = useState(currentDay);
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changed = day !== currentDay;
  const preview = getCycleLabel(day);

  function handleSave() {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateCycleStartDay(day);
      if (result.error) {
        setError(result.error);
      } else {
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 2000);
      }
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="flex-1 space-y-1.5">
          <label className="block text-sm font-medium">
            Cycle starts on day
          </label>
          <Select
            value={String(day)}
            onChange={(e) => setDay(Number(e.target.value))}
          >
            {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d === 1
                  ? "1st (calendar month)"
                  : `${d}${d === 2 ? "nd" : d === 3 ? "rd" : "th"}`}
              </option>
            ))}
          </Select>
        </div>
        <Button
          onClick={handleSave}
          disabled={!changed || isPending}
          className="shrink-0"
        >
          {isPending ? (
            <>
              <Loader2 className="animate-spin" />
              Saving...
            </>
          ) : saved ? (
            <>
              <Check className="h-4 w-4" />
              Saved
            </>
          ) : (
            "Save"
          )}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Current cycle: <span className="font-medium text-foreground">{preview}</span>
      </p>
      <p className="text-xs text-muted-foreground">
        Your income, expenses, and budget calculations will use this date range
        instead of calendar months.
      </p>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
