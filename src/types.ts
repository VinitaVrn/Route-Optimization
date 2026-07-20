// types.ts - Type definitions for Route Optimization

export interface Destination {
  name: string;
  reachTime?: string;
}

export interface RouteCoordinate {
  lat: number;
  lng: number;
  name: string;
}

export interface RouteApiResponse {
  result?: Array<{
    lat: number;
    lon: number;
    name: string;
  }>;
}

export interface LocationsPayload {
  destination1: string;
  destinations: string[];
}

declare global {
  interface Window {
    routeMarkers?: google.maps.Marker[];
    initMap?: () => void;
    addDestination?: () => void;
    submitLocations?: () => void;
    fetchRoute?: () => void;
    showSuggestions?: (input: HTMLInputElement) => void;
  }
}