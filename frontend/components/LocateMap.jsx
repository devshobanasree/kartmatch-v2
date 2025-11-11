import { MAP_CONFIGS } from '@/constants';
import { useLocateContext } from '@/contexts/LocateContext';
import { AdvancedMarker, APIProvider, Map } from '@vis.gl/react-google-maps';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Circle } from './Circle';
import DynamicLoader from './DynamicLoader';
import Marker from './Marker';
import { Polyline } from './PolyLine';

// import indiaGeoJson from '../lib/india-geo.json' with { type: 'json' };

export default function LocateMap() {
  const [mapConfig, setMapConfig] = useState(MAP_CONFIGS[0]);
  const {
    userLocation,
    onChangeUserLocation,
    appliedRadius,
    onAppliedRadius,
    mapTheme,
    onChangeMapTheme,
    onMapClick,
  } = useLocateContext();

  // console.log('vendorData', JSON.stringify(vendorData[0]));

  // const position = { lat: userLocation.lat, lng: userLocation.lng };
  // return (
  //   <div
  //     id='vendor-map'
  //     className='w-full h-full aspect-video md:aspect-[22/9] lg:aspect-[26/9] mb-8 relative z-0'></div>
  // );

  // Define the bounds as a rectangle path (close the loop)
  const indiaBounds = {
    north: 37.0902,
    south: 6.4627,
    east: 97.3953,
    west: 68.1766,
  };

  // For Polyline
  const indiaBoundsPath = [
    { lat: indiaBounds.north, lng: indiaBounds.west }, // NW
    { lat: indiaBounds.north, lng: indiaBounds.east }, // NE
    { lat: indiaBounds.south, lng: indiaBounds.east }, // SE
    { lat: indiaBounds.south, lng: indiaBounds.west }, // SW
    { lat: indiaBounds.north, lng: indiaBounds.west }, // NW again to close
  ];

  // const worldBounds = [
  //   { lat: 85, lng: -180 }, // NW
  //   { lat: -85, lng: -180 }, // SW
  //   { lat: -85, lng: 180 }, // SE
  //   { lat: 85, lng: 180 }, // NE
  //   { lat: 85, lng: -180 }, // NW again to close
  // ];

  // World rectangle (covers the whole map)
  const worldBounds = [
    { lat: 85, lng: -180 }, // NW
    { lat: -85, lng: 180 }, // SE
    { lat: 85, lng: 180 }, // NE
    { lat: 85, lng: -180 }, // NW again to close
    { lat: -85, lng: -180 }, // SW
  ];
  const worldBoundsCCW = [...worldBounds].reverse();

  // India bounds as a hole (must be in opposite winding order)
  const indiaHole = [
    { lat: indiaBounds.north, lng: indiaBounds.west }, // NW
    { lat: indiaBounds.south, lng: indiaBounds.west }, // SW
    { lat: indiaBounds.south, lng: indiaBounds.east }, // SE
    { lat: indiaBounds.north, lng: indiaBounds.east }, // NE
    { lat: indiaBounds.north, lng: indiaBounds.west }, // NW again to close
  ];
  const indiaHoleCCW = [...indiaHole].reverse();
  // const indiaGeoJsonCoords = indiaGeoJson.features[0].geometry.coordinates[0];
  // // const indiaHole = indiaGeoJsonCoords.map(([lng, lat]) => ({ lat, lng }));
  // const indiaHole = indiaGeoJsonCoords.filter(([lng, lat]) => typeof lng === 'number' && typeof lat === 'number' && !isNaN(lng) && !isNaN(lat))
  // .map(([lng, lat]) => ({ lat, lng }));
  // console.log('indiaHole', indiaHole);

  return (
    <>
      <select
        name='map-theme'
        id='map-theme'
        onChange={(e) => onChangeMapTheme(e.target.value)}>
        <option value='FOLLOW_SYSTEM'>Follow System</option>
        <option value='LIGHT'>Light</option>
        <option value='DARK'>Dark</option>
      </select>
      <APIProvider
        onLoad={() => <DynamicLoader />}
        onError={(error) => {
          console.error('Google Maps API Error:', error);
          // Handle error, e.g., show a toast notification
          toast.error(
            'Failed to load Google Maps API. Please try again later.',
            { duration: 5000 }
          );
        }}
        apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}>
        <Map
          className={
            'w-full h-full aspect-video md:aspect-[22/9] lg:aspect-[26/9] mb-8 relative z-0'
          }
          clickableIcons={false}
          colorScheme={mapTheme}
          cameraControl={true}
          cameraControlOptions={{
            position: 9.0,
          }}
          // center={userLocation}
          // defaultCenter={userLocation}
          defaultZoom={50}
          // maxZoom={22}
          // minZoom={0}
          // bound to india only
          defaultBounds={indiaBounds}
          disableDefaultUI={true}
          fullscreenControl={true}
          fullscreenControlOptions={{
            position: 6.0,
          }}
          gestureHandling={'greedy'}
          mapId={mapConfig.mapId || crypto.randomUUID()}
          mapTypeId={mapConfig.mapTypeId}
          onClick={onMapClick}
          reuseMaps={true}
          scrollwheel={true}
          styles={mapConfig.styles}
          streetViewControl={true}
          streetViewControlOptions={{
            position: 9.0,
          }}
          // tilt={45}
          // tiltInteractionEnabled={true}
          // zoom={10}
          zoomControl={true}
          zoomControlOptions={{
            position: 18.0,
          }}>
          <Marker />
          {/* Mask outside India */}
          {/* <Polygon
            paths={[worldBoundsCCW, indiaHoleCCW]}
            fillColor={'#000000'}
            fillOpacity={1}
            strokeWeight={0}
            clickable={false}
            zIndex={1}
          /> */}
          {/* India bounds border */}
          <Polyline
            path={indiaBoundsPath}
            strokeColor='#FF0000'
            strokeOpacity={1}
            strokeWeight={2}
            clickable={false}
            zIndex={2}
          />
          <Circle
            radius={appliedRadius * 1000} // Convert km to meters
            center={userLocation}
            onRadiusChanged={(newRadius) => onAppliedRadius(newRadius / 1000)}
            onCenterChanged={(newCenter) => {
              // newCenter is a google.maps.LatLng object
              onChangeUserLocation({
                lat: newCenter.lat(),
                lng: newCenter.lng(),
              });
            }}
            strokeColor={'#0c4cb3'}
            strokeOpacity={1}
            strokeWeight={3}
            fillColor={'#3b82f6'}
            fillOpacity={0.3}
            // editable
            // draggable
          />
          <AdvancedMarker position={userLocation} onMa />
        </Map>

        <div className={'flex flex-col gap-2 max-w-sm mx-auto mb-4'}>
          <label htmlFor={'map-type'}>Map Configuration</label>
          <select
            id={'map-type'}
            className={'border border-gray-300 rounded p-2'}
            value={mapConfig.id}
            onChange={(ev) => {
              const selectedConfig = MAP_CONFIGS.find(
                (config) => config.id === ev.target.value
              );
              setMapConfig(selectedConfig || MAP_CONFIGS[0]);
            }}>
            {MAP_CONFIGS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </APIProvider>
    </>
  );
}
