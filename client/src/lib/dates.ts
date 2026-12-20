// Small date helpers shared by the bills and subscriptions features.

const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;

// Today at 00:00. We ignore the time so that something due "today" is not
// treated as already late.
export function getStartOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

// How many days until a date: 0 = today, 3 = in three days, -2 = two days ago.
export function getDaysUntil(dateText: string) {
  const date = new Date(dateText);
  date.setHours(0, 0, 0, 0);

  const difference = date.getTime() - getStartOfToday().getTime();
  return Math.round(difference / ONE_DAY_IN_MS);
}

// Is this date in the current month (of the current year)?
export function isThisMonth(dateText: string) {
  const date = new Date(dateText);
  const today = new Date();
  return (
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}
