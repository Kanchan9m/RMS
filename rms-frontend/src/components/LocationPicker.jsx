
import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const pinIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const defaultPosition = [28.5355, 77.391];


function MapUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    if (
      Array.isArray(position) &&
      Number.isFinite(position[0]) &&
      Number.isFinite(position[1])
    ) {
      const current = map.getCenter();

      if (
        Math.abs(current.lat - position[0]) > 0.00001 ||
        Math.abs(current.lng - position[1]) > 0.00001
      ) {
        map.flyTo(position, 16, { animate: true });
      }
    }
  }, [map, position]);

  return null;
}


function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(event) {
      setPosition([
        event.latlng.lat,
        event.latlng.lng,
      ]);
    },
  });

  return (
    <Marker
      position={position}
      icon={pinIcon}
      draggable
      eventHandlers={{
        dragend(event) {
          const point = event.target.getLatLng();

          setPosition([point.lat, point.lng]);
        },
      }}
    />
  );
}

export default function LocationPicker({
  initialPosition = defaultPosition,
  onLocationSelect,
  onConfirm,
  onClose,
}) {
  const [position, setPosition] = useState(initialPosition);

  useEffect(() => {
    setPosition(initialPosition);
  }, [initialPosition]);

  const updatePosition = (nextPosition) => {
    setPosition(nextPosition);
    onLocationSelect?.(nextPosition);
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-gray-200">
        <MapContainer
          center={position}
          zoom={13}
          scrollWheelZoom
          style={{ height: "400px", width: "100%" }}
        >
          <MapUpdater position={position} />

          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          <LocationMarker
            position={position}
            setPosition={updatePosition}
          />
        </MapContainer>
      </div>

      <p className="text-sm text-gray-600">
        Click the map or drag the marker to select your restaurant's location.
      </p>

      <p className="text-xs text-gray-500">
        Latitude: {position[0].toFixed(6)} · Longitude:{" "}
        {position[1].toFixed(6)}
      </p>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border px-4 py-2 hover:bg-gray-50"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => onConfirm(position)}
          className="rounded-lg bg-orange-600 px-5 py-2 text-white hover:bg-orange-700"
        >
          Confirm location
        </button>
      </div>
    </div>
  );
}
