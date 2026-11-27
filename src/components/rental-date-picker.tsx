"use client";

import { useId, useState } from "react";
import { ArrowRight } from "@/components/icons";

const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
});
const longDateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

function calendarDays(month: Date) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const days: Array<Date | null> = Array.from({ length: firstDay.getDay() }, () => null);

  for (let day = 1; day <= dayCount; day += 1) {
    days.push(new Date(month.getFullYear(), month.getMonth(), day));
  }
  while (days.length % 7 !== 0) days.push(null);

  return days;
}

export function RentalDatePicker({
  pickupDate,
  returnDate,
  onChange,
}: {
  pickupDate: string;
  returnDate: string;
  onChange: (name: string, value: string) => void;
}) {
  const id = useId();
  const today = dateKey(new Date());
  const now = new Date();
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const [firstMonth, setFirstMonth] = useState(() => {
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const months = [
    firstMonth,
    new Date(firstMonth.getFullYear(), firstMonth.getMonth() + 1, 1),
  ];

  function chooseDate(value: string) {
    if (!pickupDate || returnDate || value < pickupDate) {
      onChange("pickupDate", value);
      onChange("returnDate", "");
      return;
    }

    onChange("returnDate", value);
  }

  const nextField = !pickupDate || returnDate ? "pickupDate" : "returnDate";

  return (
    <section className="rental-calendar" aria-labelledby={`${id}-title`}>
      <header className="rental-calendar__header">
        <div>
          <h3 id={`${id}-title`}>Pick your preferred dates</h3>
          <p>These are requested dates only. Availability is confirmed by staff.</p>
        </div>
        <span className="rental-calendar__legend">
          <i aria-hidden="true" />
          Selected
        </span>
      </header>

      <div className="rental-calendar__navigation">
        <button
          type="button"
          aria-label="Show previous month"
          disabled={
            firstMonth.getFullYear() === currentMonth.getFullYear() &&
            firstMonth.getMonth() === currentMonth.getMonth()
          }
          onClick={() =>
            setFirstMonth(
              (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1),
            )
          }
        >
          <ArrowRight aria-hidden="true" />
        </button>
        <span>Select dates</span>
        <button
          type="button"
          aria-label="Show next month"
          onClick={() =>
            setFirstMonth(
              (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1),
            )
          }
        >
          <ArrowRight aria-hidden="true" />
        </button>
      </div>

      <div className="rental-calendar__months">
        {months.map((month) => (
          <section
            className="rental-calendar__month"
            key={`${month.getFullYear()}-${month.getMonth()}`}
            aria-label={monthFormat.format(month)}
          >
            <h4>{monthFormat.format(month)}</h4>
            <div className="rental-calendar__days">
              {weekdays.map((day) => (
                <span className="rental-calendar__weekday" key={day}>
                  {day}
                </span>
              ))}
              {calendarDays(month).map((date, index) => {
                if (!date) {
                  return <span className="rental-calendar__empty" key={`empty-${index}`} />;
                }

                const value = dateKey(date);
                const isStart = value === pickupDate;
                const isEnd = value === returnDate;
                const isInRange = Boolean(pickupDate && returnDate && value > pickupDate && value < returnDate);
                const className = [
                  "rental-calendar__date",
                  isStart ? "is-start" : "",
                  isEnd ? "is-end" : "",
                  isInRange ? "is-in-range" : "",
                  value === today ? "is-today" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    className={className}
                    type="button"
                    key={value}
                    disabled={value < today}
                    aria-label={`Select ${longDateFormat.format(date)} as ${
                      nextField === "pickupDate" ? "pickup" : "return"
                    } date`}
                    aria-pressed={isStart || isEnd}
                    data-field-target={nextField}
                    onClick={() => chooseDate(value)}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <p className="rental-calendar__hint" aria-live="polite">
        {!pickupDate
          ? "Choose a pickup date, then choose a return date."
          : !returnDate
            ? `Pickup ${longDateFormat.format(new Date(`${pickupDate}T12:00:00`))}. Now choose a return date.`
            : `${longDateFormat.format(new Date(`${pickupDate}T12:00:00`))} to ${longDateFormat.format(
                new Date(`${returnDate}T12:00:00`),
              )}. Select another date to start over.`}
      </p>
    </section>
  );
}
