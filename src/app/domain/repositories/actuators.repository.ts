import { Observable } from 'rxjs';
import { ActuatorsState } from '../entities/actuator.entity';

export abstract class ActuatorsRepository {
  abstract getState(): Observable<ActuatorsState>;
  abstract setIrrigation(active: boolean): Observable<ActuatorsState>;
  abstract setVentilation(active: boolean): Observable<ActuatorsState>;
}
