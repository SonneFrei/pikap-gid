// The article and the calculator must use the same dated coefficient table.
window.RULES = Object.freeze({massLimitKg:3500});
window.utilRow = kg => {
  if (kg > 5000) return null;
  const year = Number(importRules.asOf.slice(0,4));
  const label = kg<=2500 ? 'до 2,5 т включительно' : kg<=3500 ? 'свыше 2,5 до 3,5 т включительно' : 'свыше 3,5 до 5 т включительно';
  return {label, year, new:importRules.utilization(kg,year).kopecks/100};
};
