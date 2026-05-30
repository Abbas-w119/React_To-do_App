/**
 * Returns the local date string in YYYY-MM-DD format.
 * @param {Date} [date] - Optional date object. Defaults to current date.
 * @returns {string} - YYYY-MM-DD string in local time.
 */
export const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Returns today's local date key in YYYY-MM-DD format.
 * @returns {string} - YYYY-MM-DD string.
 */
export const getTodayKey = () => {
  return getLocalDateString(new Date());
};
