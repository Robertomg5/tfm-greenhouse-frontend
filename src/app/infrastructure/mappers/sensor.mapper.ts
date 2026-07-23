import { Sensor, SensorName } from '../../domain/entities/sensor.entity';
import {
  Actuator,
  ActuatorsState,
} from '../../domain/entities/actuator.entity';

const SENSOR_UNITS: Record<SensorName, string> = {
  temperature: '°C',
  humidity: '%',
  solar_radiation: 'W/m²',
  soil_moisture: '%',
  water_level: '%',
  crop_growth: 'index',
};

interface RawSensorDto {
  name?: string;
  value?: number;
  unit?: string;
  timestamp?: string;
}

export class SensorMapper {
  static fromJson(raw: RawSensorDto, fallbackName?: SensorName): Sensor {
    const name = (raw.name ?? fallbackName ?? 'temperature') as SensorName;
    return new Sensor(
      name,
      Number(raw.value ?? 0),
      raw.unit ?? SENSOR_UNITS[name] ?? '',
      raw.timestamp ? new Date(raw.timestamp) : new Date(),
    );
  }

  static listFromJson(raw: unknown): Sensor[] {
    if (Array.isArray(raw)) {
      return raw.map((entry) => SensorMapper.fromJson(entry as RawSensorDto));
    }
    if (raw && typeof raw === 'object') {
      const record = raw as Record<string, unknown>;
      if ('sensors' in record && Array.isArray(record['sensors'])) {
        return (record['sensors'] as RawSensorDto[]).map((entry) =>
          SensorMapper.fromJson(entry),
        );
      }
      return Object.keys(record).map((key) => {
        const value = record[key];
        if (typeof value === 'number') {
          return SensorMapper.fromJson({ name: key, value }, key as SensorName);
        }
        if (value && typeof value === 'object') {
          return SensorMapper.fromJson(
            { name: key, ...(value as RawSensorDto) },
            key as SensorName,
          );
        }
        return SensorMapper.fromJson({ name: key }, key as SensorName);
      });
    }
    return [];
  }
}

interface RawActuatorsDto {
  irrigation?: { active?: boolean; power_kw?: number } | boolean;
  ventilation?: { active?: boolean; power_kw?: number } | boolean;
}

export class ActuatorsMapper {
  static fromJson(raw: RawActuatorsDto): ActuatorsState {
    const irrigation = ActuatorsMapper.actuatorFromRaw(
      raw.irrigation,
      'irrigation',
      0.5,
    );
    const ventilation = ActuatorsMapper.actuatorFromRaw(
      raw.ventilation,
      'ventilation',
      0.3,
    );
    return new ActuatorsState(irrigation, ventilation);
  }

  private static actuatorFromRaw(
    value: { active?: boolean; power_kw?: number } | boolean | undefined,
    kind: 'irrigation' | 'ventilation',
    defaultPower: number,
  ): Actuator {
    if (typeof value === 'boolean') {
      return new Actuator(kind, value, defaultPower);
    }
    return new Actuator(
      kind,
      Boolean(value?.active),
      Number(value?.power_kw ?? defaultPower),
    );
  }
}
