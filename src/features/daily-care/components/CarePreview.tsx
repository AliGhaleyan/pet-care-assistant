"use client";
import { useState } from "react";
import { useTranslations, useFormatter } from "next-intl";
import { Fish, Droplets, Volleyball, Check } from "lucide-react";
const tasks = [
  ["food", 8, Fish, "bg-orange-100 text-orange-800"],
  ["water", 13, Droplets, "bg-sky-100 text-sky-800"],
  ["play", 18, Volleyball, "bg-purple-100 text-purple-800"],
] as const;
export function CarePreview() {
  const [checked, setChecked] = useState<string[]>([]);
  const t = useTranslations("Home");
  const format = useFormatter();
  return (
    <section
      aria-labelledby="schedule"
      className="rounded-[2rem] bg-[#d7eee4] p-4 sm:p-7"
    >
      <div className="flex items-end justify-between px-2">
        <div className="pb-4">
          <h2 id="schedule" className="text-xl font-bold sm:text-2xl">
            {t("today")}
          </h2>
          <p role="status" className="mt-1 text-sm">
            {checked.length === tasks.length
              ? t("complete")
              : t("progress", { done: checked.length, total: tasks.length })}
          </p>
        </div>
        <svg viewBox="0 0 120 94" className="w-24 sm:w-32" aria-hidden="true">
          <circle cx="60" cy="60" r="49" fill="#ffdf99" />
          <path
            d="M18 94Q10 78 20 53L16 13Q16 6 23 9L48 28Q60 25 72 28L97 9Q104 6 104 13L100 53Q110 78 102 94"
            fill="#f39b60"
          />
          <path d="M25 23L27 43L39 34M95 23L93 43L81 34" fill="#a84736" />
          <path d="M32 94Q28 78 48 69Q60 54 72 69Q92 78 88 94" fill="#fff8e8" />
          <g fill="none" stroke="#422f28" strokeWidth="3" strokeLinecap="round">
            <path d="M31 58Q38 49 45 58M75 58Q82 49 89 58M60 70Q55 80 49 73M60 70Q65 80 71 73M56 66H64L60 70Z" />
            <path d="M28 70L7 66M29 76L6 79M92 70L113 66M91 76L114 79" />
          </g>
        </svg>
      </div>
      <ul className="relative space-y-3">
        {tasks.map(([key, hour, Icon, color]) => {
          const done = checked.includes(key);
          return (
            <li key={key}>
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-white p-4 focus-within:outline-2">
                <span className={"rounded-xl p-3 " + color}>
                  <Icon aria-hidden size={22} />
                </span>
                <span className="flex-1">
                  <span className={done ? "line-through" : "font-semibold"}>
                    {t(key)}
                  </span>
                  <span
                    dir="ltr"
                    className="block w-fit text-sm text-slate-600"
                  >
                    {format.number(hour, { minimumIntegerDigits: 2 })}:
                    {format.number(0, { minimumIntegerDigits: 2 })}
                  </span>
                </span>
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={done}
                  onChange={() =>
                    setChecked((prev) =>
                      prev.includes(key)
                        ? prev.filter((id) => id !== key)
                        : [...prev, key],
                    )
                  }
                />
                <span className="rounded-full border border-teal-900/30 p-1 text-transparent peer-checked:bg-primary peer-checked:text-white">
                  <Check size={17} aria-hidden />
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
