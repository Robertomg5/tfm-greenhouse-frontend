export type SensorName =
  | 'temperature'
  | 'humidity'
  | 'solar_radiation'
  | 'soil_moisture'
  | 'water_level'
  | 'crop_growth';

export class Sensor {
  constructor(
    public readonly name: SensorName,
    public readonly value: number,
    public readonly unit: string,
    public readonly timestamp: Date,
  ) {}
}
