/**
 * Calculates the fine for a late book return.
 *
 * @param dueDate - The date the book was due (ISO string or Date)
 * @param returnDate - The date the book was actually returned (ISO string or Date)
 * @param ratePerDay - The fine rate per day of lateness (default: 0.50)
 * @returns The fine amount (0 if returned on time or early)
 */
export function calculateFine(
  dueDate: Date | string,
  returnDate: Date | string,
  ratePerDay: number = 0.50,
): number {
  const due = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
  const returned = typeof returnDate === 'string' ? new Date(returnDate) : returnDate;

  // Normalize to start of day for day-level comparison
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const returnDay = new Date(
    returned.getFullYear(),
    returned.getMonth(),
    returned.getDate(),
  );

  const diffMs = returnDay.getTime() - dueDay.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) {
    return 0;
  }

  return parseFloat((diffDays * ratePerDay).toFixed(2));
}