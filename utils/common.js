exports.ageCalculator = (dob) => {
  const currentDate = new Date();
  const dobDate = new Date(dob);

  let ageYear = currentDate.getFullYear() - dobDate.getFullYear();
  let ageMonth = currentDate.getMonth() - dobDate.getMonth();
  let ageDay = currentDate.getDate() - dobDate.getDate();

  // Adjust month and year if current month is less than birth month
  if (ageMonth < 0) {
    ageYear--;
    ageMonth += 12;
  }

  // Adjust day and month if current day is less than birth day
  if (ageDay < 0) {
    ageMonth--;
    // Get the number of days in the previous month
    const previousMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      0
    );
    ageDay += previousMonth.getDate();
  }

  // Ensure ageMonth is non-negative after day adjustment
  if (ageMonth < 0) {
    ageYear--;
    ageMonth += 12;
  }
  return `${ageYear}Y ${ageMonth}M ${ageDay}D`;
};
