import { format, addDays, isSunday, startOfDay } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Clock } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";

export const istNow = () => new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);

export const timeLabel = (t) => {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export const freeTimes = (slots, d) => {
  const now = istNow();
  const day = format(d, "yyyy-MM-dd");
  const isToday = day === format(now, "yyyy-MM-dd");
  const nowMin = now.getHours() * 60 + now.getMinutes() + 60;
  return slots.times.filter((t) => {
    if (slots.booked.includes(`${day} ${t}`)) return false;
    const [h, m] = t.split(":").map(Number);
    return !isToday || h * 60 + m > nowMin;
  });
};

const CAL_CLS = {
  months: "flex flex-col",
  month: "space-y-3",
  caption: "relative flex items-center justify-center pt-1",
  caption_label: "font-display text-base font-semibold text-white",
  nav: "flex items-center",
  nav_button: "grid h-8 w-8 place-items-center rounded-full border border-white/15 text-white transition-colors hover:border-[#FCD800] hover:text-[#FCD800] disabled:opacity-30",
  nav_button_previous: "absolute left-0",
  nav_button_next: "absolute right-0",
  table: "w-full border-collapse",
  head_row: "flex",
  head_cell: "w-9 sm:w-10 font-body text-[11px] font-bold uppercase text-[#969696]",
  row: "mt-1.5 flex w-full",
  cell: "p-0 text-center",
  day: "h-9 w-9 sm:h-10 sm:w-10 rounded-full font-body text-sm font-semibold text-white transition-[background-color,transform] hover:scale-105 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCD800]",
  day_selected: "!bg-[#FCD800] !text-[#0A0A0A]",
  day_today: "ring-1 ring-inset ring-[#FCD800]/60",
  day_outside: "opacity-30",
  day_disabled: "!text-[#5a5a5a] hover:!bg-transparent hover:!scale-100 cursor-not-allowed",
  day_hidden: "invisible",
};

export const SlotPicker = ({ slots, date, time, onDate, onTime }) => {
  const today = startOfDay(istNow());
  const disabled = (d) => d < today || d > addDays(today, slots.days_ahead) || isSunday(d) || freeTimes(slots, d).length === 0;
  const times = date ? freeTimes(slots, date) : [];

  return (
    <div className="grid min-w-0 gap-6 sm:grid-cols-[auto_1fr]">
      <div className="mx-auto rounded-2xl border border-white/10 bg-[#0A0A0A] p-2 sm:mx-0 sm:p-3" data-testid="funnel-calendar">
        <Calendar mode="single" selected={date} onSelect={(d) => { onDate(d); onTime(""); }} disabled={disabled} fromDate={today} toDate={addDays(today, slots.days_ahead)} showOutsideDays={false} classNames={CAL_CLS} />
      </div>
      <div>
        <p className="flex items-center gap-2 font-body text-sm font-semibold text-[#d4d4d4]">
          <Clock className="h-4 w-4 text-[#FCD800]" aria-hidden="true" />
          {date ? format(date, "EEEE, d MMMM") : "Select a date first"}
        </p>
        <p className="mt-1 font-body text-xs text-[#969696]">All times are in IST</p>
        <AnimatePresence mode="wait">
          {date && (
            <motion.div key={format(date, "yyyy-MM-dd")} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-2">
              {times.map((t, i) => (
                <motion.button
                  key={t}
                  type="button"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  aria-pressed={time === t}
                  data-testid={`slot-time-${t.replace(":", "")}`}
                  onClick={() => onTime(t)}
                  className={`rounded-xl border px-2 py-2.5 font-body text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCD800] ${time === t ? "border-[#FCD800] bg-[#FCD800] text-[#0A0A0A]" : "border-white/15 text-white hover:border-[#FCD800]/60"}`}
                >
                  {timeLabel(t)}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
