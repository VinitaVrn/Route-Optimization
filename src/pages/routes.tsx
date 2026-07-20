import { useEffect, useRef, useState } from 'react';
import type { Destination, RouteApiResponse, RouteCoordinate, LocationsPayload } from '../types';
import { GOOGLE_API_KEY } from '../config';

const Routes = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [destinationCount, setDestinationCount] = useState(0);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [startLocation, setStartLocation] = useState('');

  useEffect(() => {
    if (mapRef.current && !map) {
      const center = { lat: 12.9716, lng: 77.5946 };
      const mapInstance = new google.maps.Map(mapRef.current, {
        zoom: 12,
        center,
      });

      new google.maps.Marker({
        position: center,
        map: mapInstance,
        title: 'Bangalore',
      });

      setMap(mapInstance);
    }
  }, [map]);

  const addDestination = () => {
    setDestinationCount((prev) => prev + 1);
    setDestinations((prev) => [...prev, { name: '' }]);
  };

    const removeDestination = (index: number) => {
    setDestinations((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDestinationChange = (index: number, value: string) => {
    const updated = [...destinations];
    updated[index].name = value;
    setDestinations(updated);
  };

  const handleReachTimeChange = (index: number, value: string) => {
    const updated = [...destinations];
    updated[index].reachTime = value;
    setDestinations(updated);
  };

  const submitLocations = async () => {
    if (!startLocation || destinations.length === 0) {
      alert('Please enter at least two destinations.');
      return;
    }

    const payload: LocationsPayload = {
      destination1: startLocation,
      destinations: destinations.map((d) => d.name),
    };

    try {
      const res = await fetch('http://localhost:4444/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      console.log(result);
      alert('Locations submitted and saved!');
    } catch (error) {
      console.error('Error submitting locations:', error);
      alert('Failed to submit locations');
    }
  };

  const fetchRoute = async () => {
    if (!map) return;
    if (!startLocation) {
      alert('Start location required');
      return;
    }

    try {
      const destinationsParam = encodeURIComponent(JSON.stringify(destinations));
      const res = await fetch(
        `http://localhost:4444/route?start=${encodeURIComponent(
          startLocation
        )}&destinations=${destinationsParam}`
      );
      const data: RouteApiResponse = await res.json();

      if (!data.result) {
        alert('Could not fetch route');
        return;
      }

      const routeCoords: RouteCoordinate[] = data.result.map((p) => ({
        lat: p.lat,
        lng: p.lon,
        name: p.name,
      }));

      const path = routeCoords.map((p) => ({ lat: p.lat, lng: p.lng }));

      const routeLine = new google.maps.Polyline({
        path,
        geodesic: true,
        strokeColor: '#FF0000',
        strokeOpacity: 1.0,
        strokeWeight: 2,
      });

      routeLine.setMap(map);

 
      if (window.routeMarkers) {
        window.routeMarkers.forEach((marker) => marker.setMap(null));
      }
      window.routeMarkers = [];

      let labelIndex = 1;
      routeCoords.forEach((p, i) => {
        const marker = new google.maps.Marker({
          position: { lat: p.lat, lng: p.lng },
          map,
          label: i === 0 ? 'S' : `${labelIndex++}`,
          title: i === 0 ? `Start: ${p.name}` : `Stop ${labelIndex - 1}: ${p.name}`,
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `<strong>${i === 0 ? 'Start' : `Stop ${labelIndex - 1}`}: ${p.name}</strong>`,
        });

        marker.addListener('click', () => infoWindow.open(map, marker));
        window.routeMarkers?.push(marker);
      });

      map.setCenter(path[0]);
    } catch (error) {
      console.error('Error fetching route:', error);
      alert('Failed to fetch route');
    }
  };

return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Route Optimization</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel - Form */}
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h2 className="text-xl font-semibold mb-4 text-gray-700">Location Details</h2>
              
              {/* Start Location */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Starting Location *
                </label>
                <input
                  type="text"
                  placeholder="Enter your starting point"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                />
              </div>

              {/* Destinations */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">
                    Destinations
                  </label>
                  <button
                    className="text-sm bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition"
                    onClick={addDestination}
                  >
                    + Add Destination
                  </button>
                </div>

                {destinations.length === 0 && (
                  <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                    <p>No destinations added yet</p>
                    <p className="text-sm">Click "Add Destination" to get started</p>
                  </div>
                )}

                {destinations.map((d, i) => (
                  <div key={i} className="border border-gray-200 rounded-lg p-4 bg-white">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-700">Destination {i + 1}</h3>
                      <button
                        onClick={() => removeDestination(i)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                    
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Enter destination address"
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={d.name}
                        onChange={(e) => handleDestinationChange(i, e.target.value)}
                      />
                      
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">
                          Expected Reach Time (Optional)
                        </label>
                        <input
                          type="time"
                          className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          value={d.reachTime || ''}
                          onChange={(e) => handleReachTimeChange(i, e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                className="flex-1 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition font-medium shadow-md"
                onClick={submitLocations}
              >
                💾 Submit Locations
              </button>
              <button
                className="flex-1 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition font-medium shadow-md"
                onClick={fetchRoute}
              >
                🗺️ Mark Route
              </button>
            </div>
          </div>

          {/* Right Panel - Map */}
          <div className="lg:sticky lg:top-6">
            <div className="bg-gray-100 rounded-lg overflow-hidden shadow-md">
              <div className="bg-gray-800 text-white px-4 py-2">
                <h3 className="font-semibold">Map View</h3>
              </div>
              <div ref={mapRef} className="w-full h-[600px]"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Routes;