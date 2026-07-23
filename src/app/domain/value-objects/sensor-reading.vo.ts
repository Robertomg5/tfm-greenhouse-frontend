import { SensorName } from '../entities/sensor.entity';

export class SensorReading {
  constructor(
    public readonly name: SensorName,
    public readonly value: number,
    public readonly unit: string,
    public readonly timestamp: Date,
  ) {}
}
