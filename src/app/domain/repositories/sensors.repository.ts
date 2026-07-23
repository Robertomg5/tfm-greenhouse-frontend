import { Observable } from 'rxjs';
import { Sensor, SensorName } from '../entities/sensor.entity';

export abstract class SensorsRepository {
  abstract getAll(): Observable<Sensor[]>;
  abstract getByName(name: SensorName): Observable<Sensor>;
}
