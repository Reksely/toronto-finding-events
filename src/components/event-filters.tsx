"use client";

/**
 * The filter bar above the Event list (REQUIREMENTS.md R14–R17), built from Arc controls:
 * search field (R14), Category chips (R15), date presets plus a custom range (R16)
 * and a free-only switch (R17).
 *
 * It holds no state: the Explorer owns the filters and filterEvents() applies them.
 */
import { ChipGroup } from "@/components/arc/chip-group/chip-group";
import { DateRangePicker, type DateRange } from "@/components/arc/date-range-picker/date-range-picker";
import { SearchField } from "@/components/arc/search-field/search-field";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Switch } from "@/components/arc/switch/switch";
import type { Category } from "@/lib/events";
import type { DatePreset, DayRange, EventFilters } from "@/lib/filter-events";
import { CATEGORIES, categoryLabel } from "@/lib/format-event";

const CATEGORY_CHIPS = CATEGORIES.map((category) => ({ value: category, label: categoryLabel(category) }));

const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: "any", label: "Any time" },
  { value: "today", label: "Today" },
  { value: "weekend", label: "This weekend" },
  { value: "month", label: "This month" },
];

type EventFiltersProps = {
  filters: EventFilters;
  onChange: (filters: EventFilters) => void;
  /** The sidebar; the custom-range panel stays inside it instead of spilling under the map. */
  boundary: () => HTMLElement | null;
};

/** Returns the stacked filter controls; every change calls onChange with the whole new filter set. */
export function EventFilterBar({ filters, onChange, boundary }: EventFiltersProps) {
  const update = (changes: Partial<EventFilters>) => onChange({ ...filters, ...changes });

  // A custom range leaves no preset segment highlighted, and the picker shows the range.
  const presetValue = typeof filters.date === "string" ? filters.date : "custom";
  const customRange = typeof filters.date === "string" ? null : toDateRange(filters.date);

  return (
    <div className="flex flex-col gap-3">
      <SearchField
        label="Search events"
        placeholder="Search title, description or venue"
        value={filters.text}
        onValueChange={(text) => update({ text })}
      />
      <ChipGroup
        label="Category"
        className="category-chips"
        options={CATEGORY_CHIPS}
        value={filters.categories}
        onValueChange={(picked) => update({ categories: picked as Category[] })}
      />
      <SegmentedControl
        label="Date"
        options={DATE_PRESETS}
        value={presetValue}
        onValueChange={(preset) => update({ date: preset as DatePreset })}
        fullWidth
      />
      <DateRangePicker
        label="Custom dates"
        placeholder="Custom dates"
        presets={[]}
        months={1}
        boundary={boundary}
        value={customRange}
        onChange={(range) => update({ date: toDayRange(range) })}
      />
      <Switch
        label="Free only"
        checked={filters.freeOnly}
        onCheckedChange={(freeOnly) => update({ freeOnly })}
      />
    </div>
  );
}

/**
 * Returns the picker's range as Toronto days. The picker gives local midnights for the
 * calendar days the viewer clicked, so their local date is the day they meant.
 */
function toDayRange(range: DateRange): DayRange {
  return { first: localDay(range.start), last: localDay(range.end) };
}

/** Returns a DayRange as the picker's local-midnight dates. */
function toDateRange(days: DayRange): DateRange {
  return { start: localMidnight(days.first), end: localMidnight(days.last) };
}

/** Returns the viewer's local calendar day of `date` as "YYYY-MM-DD". */
function localDay(date: Date): string {
  return date.toLocaleDateString("en-CA");
}

/** Returns local midnight of a "YYYY-MM-DD" day. */
function localMidnight(day: string): Date {
  const [year, month, dayOfMonth] = day.split("-").map(Number);
  return new Date(year, month - 1, dayOfMonth);
}
