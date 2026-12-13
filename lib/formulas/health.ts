import { computeClinicalBmi } from "../utils/bmiEngine";

export interface BmiResult {
  bmi: number;
  category: string;
  healthyWeightRange: {
    min: number;
    max: number;
  };
  ponderalIndex?: number;
  bodyFatPercentage?: number;
  isPediatric?: boolean;
  percentile?: number;
}

export const calculateBmi = (
  weightKg: number,
  heightCm: number,
  age?: number,
  gender?: "male" | "female"
): BmiResult => {
  const report = computeClinicalBmi({
    weightKg,
    heightCm,
    age,
    gender,
    standard: "who",
  });

  if (!report.valid) {
    return {
      bmi: 0,
      category: "Invalid input",
      healthyWeightRange: { min: 0, max: 0 },
    };
  }

  return {
    bmi: report.bmi,
    category: report.legacyCategory,
    healthyWeightRange: report.healthyWeightRangeKg,
    ponderalIndex: report.ponderalIndex,
    bodyFatPercentage: report.bodyFatPercentage ?? undefined,
    isPediatric: report.isPediatric,
    percentile: report.pediatric?.percentile,
  };
};
