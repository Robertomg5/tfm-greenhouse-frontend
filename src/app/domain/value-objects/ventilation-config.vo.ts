export class VentilationConfig {
  constructor(
    public readonly tempOn: number,
    public readonly tempOff: number,
  ) {
    if (tempOn <= tempOff) {
      throw new Error(
        `Configuración de ventilación inválida: temp_on (${tempOn}) debe ser mayor que temp_off (${tempOff}).`,
      );
    }
  }
}
