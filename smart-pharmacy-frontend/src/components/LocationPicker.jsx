import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { useState } from "react";

const LocationPicker = ({ setLocation }) => {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_API_KEY
  });

  const [marker, setMarker] = useState(null);

  if (!isLoaded) return <p>Loading map...</p>;

  return (
    <GoogleMap
      zoom={13}
      center={{ lat: 28.6139, lng: 77.2090 }} // default Delhi
      mapContainerClassName="w-full h-64"
      onClick={(e) => {
        const lat = e.latLng.lat();
        const lng = e.latLng.lng();

        setMarker({ lat, lng });
        setLocation({ lat, lng });
      }}
    >
      {marker && <Marker position={marker} />}
    </GoogleMap>
  );
};

export default LocationPicker;