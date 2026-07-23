export type ActuatorKind = 'irrigation' | 'ventilation';

export class Actuator {
  constructor(
    public readonly kind: ActuatorKind,
    public readonly active: boolean,
    public readonly powerKw: number,
  ) {}
}

export class ActuatorsState {
  constructor(
    public readonly irrigation: Actuator,
    public readonly ventilation: Actuator,
  ) {}
}
