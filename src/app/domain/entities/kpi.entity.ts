export class Kpi {
  constructor(
    public readonly totalWaterLiters: number,
    public readonly totalEnergyKwh: number,
    public readonly pumpEnergyKwh: number,
    public readonly fanEnergyKwh: number,
    public readonly finalCropGrowth: number,
    public readonly waterEfficiency: number,
    public readonly waterStressHours: number,
    public readonly irrigationActivations: number,
    public readonly ventilationHours: number,
    public readonly ventilationActivations: number,
  ) {}
}
