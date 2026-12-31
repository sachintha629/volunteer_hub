export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export const COLOMBO_CENTER: GeoPoint = {
  latitude: 6.9157,
  longitude: 79.8636,
};

const KNOWN_LOCATIONS: Array<{ match: string; coords: GeoPoint }> = [
  { match: 'mount lavinia', coords: { latitude: 6.8301, longitude: 79.863 } },
  { match: 'dehiwala', coords: { latitude: 6.8511, longitude: 79.8659 } },
  { match: 'wellawatte', coords: { latitude: 6.8741, longitude: 79.8612 } },
  { match: 'bambalapitiya', coords: { latitude: 6.8935, longitude: 79.8565 } },
  { match: 'kollupitiya', coords: { latitude: 6.9102, longitude: 79.8504 } },
  { match: 'town hall', coords: { latitude: 6.9157, longitude: 79.8636 } },
  { match: 'borella', coords: { latitude: 6.9147, longitude: 79.8778 } },
  { match: 'colombo 08', coords: { latitude: 6.9188, longitude: 79.869 } },
  { match: 'colombo 07', coords: { latitude: 6.9061, longitude: 79.8657 } },
  { match: 'nugegoda', coords: { latitude: 6.8649, longitude: 79.8997 } },
  { match: 'maharagama', coords: { latitude: 6.848, longitude: 79.9265 } },
  { match: 'nawala', coords: { latitude: 6.8895, longitude: 79.8887 } },
  { match: 'rajagiriya', coords: { latitude: 6.9086, longitude: 79.8933 } },
  { match: 'kotte', coords: { latitude: 6.8905, longitude: 79.9182 } },
  { match: 'battaramulla', coords: { latitude: 6.8994, longitude: 79.9188 } },
  { match: 'moratuwa', coords: { latitude: 6.773, longitude: 79.8816 } },
  { match: 'fort', coords: { latitude: 6.9344, longitude: 79.8428 } },
  { match: 'pettah', coords: { latitude: 6.9369, longitude: 79.8547 } },
  { match: 'galle', coords: { latitude: 6.0535, longitude: 80.221 } },
  { match: 'kandy', coords: { latitude: 7.2906, longitude: 80.6337 } },
  { match: 'negombo', coords: { latitude: 7.2008, longitude: 79.8737 } },
  { match: 'gampaha', coords: { latitude: 7.084, longitude: 80.0098 } },
  { match: 'jaffna', coords: { latitude: 9.6615, longitude: 80.0255 } },
  { match: 'matara', coords: { latitude: 5.9549, longitude: 80.555 } },
  { match: 'kurunegala', coords: { latitude: 7.4863, longitude: 80.3647 } },
];

export function resolveSriLankaCoordinates(location: string): GeoPoint {
  const normalized = location.trim().toLowerCase();
  const found = KNOWN_LOCATIONS.find((entry) =>
    normalized.includes(entry.match)
  );
  return found ? found.coords : COLOMBO_CENTER;
}

export function buildOpenStreetMapUrl(
  latitude: number,
  longitude: number,
  zoom = 15
): string {
  const lat = latitude.toFixed(6);
  const lng = longitude.toFixed(6);
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`;
}
