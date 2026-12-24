// Personal numbers from roll number FA24-BCS-053
const N = 53;

module.exports = {
  N,
  P: (N % 5) + 8, // 11 products are seeded
  S: (N % 4) + 4, // 5 products per page
  L: (N % 6) + 2  // stock below 7 (and above 0) = "Low stock"
};
