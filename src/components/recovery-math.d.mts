export type CopperScenario = {
  grade: number;
  recovery: number;
  price: number;
  cost: number;
};
export function processingScreen(inputs: CopperScenario): {
  atFullRecovery: number;
  recoveredValue: number;
  difference: number;
  requiredRecovery: number | null;
};
