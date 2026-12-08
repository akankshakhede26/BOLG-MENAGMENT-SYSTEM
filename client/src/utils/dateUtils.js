export const formatEditorialDate = (dateValue, longMonth = false) => {
  if (!dateValue) return "";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: longMonth ? "long" : "short",
    year: "numeric",
  });
};
