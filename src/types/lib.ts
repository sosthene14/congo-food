import { getDistance } from 'geolib';

export type Coordinates = {
  latitude: number;
  longitude: number;
};
export type CoordinatesUser = {
  lat: number;
  lng: number;
};
export const fileToBase64 = (file: File | Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  export function getFormattedDistance(pointA: Coordinates, pointB: CoordinatesUser) {
    if (pointA && pointB){
        const distanceInMeters = getDistance(pointA, pointB);

  if (distanceInMeters < 1000) {
    return `${distanceInMeters} m`;
  }

  const distanceInKm = distanceInMeters / 1000;
  return `${distanceInKm.toFixed(3)} km`;
    }

}

export const getUserLocation = (): Promise<GeolocationPosition> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error("La géolocalisation n'est pas supportée par votre navigateur."));
    }

    navigator.geolocation.getCurrentPosition(
      (position) => resolve(position),
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(new Error("Permission refusée pour accéder à la position."));
            break;
          case error.POSITION_UNAVAILABLE:
            reject(new Error("La position n'est pas disponible."));
            break;
          case error.TIMEOUT:
            reject(new Error("La demande de position a expiré."));
            break;
          default:
            reject(new Error("Erreur inconnue lors de la récupération de la position."));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
};
