// Feed grade and recovery are percentages. One tonne is 1,000 kg.
// The hypothetical product is valued at the full stated price before any deductions.
export function processingScreen({ grade, recovery, price, cost }) {
  if (
    ![grade, recovery, price, cost].every(Number.isFinite) ||
    grade <= 0 ||
    grade > 100 ||
    recovery < 0 ||
    recovery > 100 ||
    price <= 0 ||
    cost < 0
  ) {
    throw new RangeError("Invalid copper scenario");
  }
  // Keep the four decimal places produced by the slider increments. This
  // prevents a floating-point residue at the exact processing threshold.
  const atFullRecovery = Number(((grade * price) / 100).toFixed(4));
  const recoveredValue = Number(((atFullRecovery * recovery) / 100).toFixed(4));
  const difference = Number((recoveredValue - cost).toFixed(4));
  const requiredRecovery =
    cost > atFullRecovery ? null : (100 * cost) / atFullRecovery;
  return { atFullRecovery, recoveredValue, difference, requiredRecovery };
}
