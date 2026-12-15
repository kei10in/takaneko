import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, assert, expect, it, vi } from "vitest";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { NaiveMonth } from "~/utils/datetime/NaiveMonth.ts";
import { Calendar } from "./Calendar.tsx";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it.each([
  { year: 2022, linkedMonth: 7, href: "/calendar/2022/07", disabledMonths: [4, 6] },
  { year: 2027, linkedMonth: 1, href: "/calendar/2027/01", disabledMonths: [2] },
])("$year 年の月選択には表示できる月へのリンクだけを出す", (testCase) => {
  const { year, linkedMonth, href, disabledMonths } = testCase;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-07-01T00:00:00+09:00"));

  const month = new NaiveMonth(year, linkedMonth);
  render(
    <MemoryRouter initialEntries={[href]}>
      <Calendar events={[]} month={month} today={NaiveDate.todayInJapan()} />
    </MemoryRouter>,
  );

  fireEvent.click(
    screen.getByRole("button", { name: `${year}年${String(linkedMonth).padStart(2, "0")}月` }),
  );

  const monthLink = screen
    .getAllByRole("link", { name: `${linkedMonth} 月` })
    .find((link) => link.getAttribute("href") === href);
  const monthList = monthLink?.closest("ul");
  assert(monthList, `${href} へのリンクが月選択にある`);

  disabledMonths.forEach((disabledMonth) => {
    const label = `${disabledMonth} 月`;
    expect(within(monthList).getByText(label)).toBeTruthy();
    expect(within(monthList).queryByRole("link", { name: label })).toBeNull();
  });
});
