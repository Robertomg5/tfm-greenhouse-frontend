/** Una población localizada geográficamente (resultado del geocoding). */
export interface GeoLocation {
  name: string;
  latitude: number;
  longitude: number;
  admin1: string | null; // región / comunidad autónoma
  country: string | null;
  /** Nombre legible completo, p. ej. "Valencia, Comunidad Valenciana, España". */
  displayName: string;
}
