import { Fragment, useCallback, useMemo } from 'react';

import {
  AdvancedMarker,
  AdvancedMarkerAnchorPoint,
  CollisionBehavior,
  InfoWindow,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';

import { useLocateContext } from '@/contexts/LocateContext';

export default function Marker() {
  const {
    vendorData,
    hoverId,
    selectedId,
    anchorPoint,
    selectedMarker,
    infoWindowShown,
    onMouseEnter,
    onMouseLeave,
    onMarkerClick,
    onInfowindowCloseClick,
  } = useLocateContext();

  const markers = vendorData.map((vendor, index) => ({
    id: vendor._id,
    position: { lat: vendor.latitude, lng: vendor.longitude },
    type: 'pin', // or 'html' if you want custom HTML markers
    zIndex: index,
  }));

  const Z_INDEX_SELECTED = vendorData.length;
  const Z_INDEX_HOVER = vendorData.length + 1;

  // proposed version
  // Memoize marker click handlers for each marker
  const markerClickHandlers = useMemo(() => {
    const handlers = {};
    markers.forEach(({ id }) => {
      handlers[id] = (marker) => onMarkerClick(id, marker);
    });
    return handlers;
  }, [markers, onMarkerClick]);

  return (
    <>
      {markers.map(({ id, zIndex: zIndexDefault, position, type }) => {
        let zIndex = zIndexDefault;

        if (hoverId === id) {
          zIndex = Z_INDEX_HOVER;
        }

        if (selectedId === id) {
          zIndex = Z_INDEX_SELECTED;
        }

        if (type === 'pin') {
          return (
            <Fragment key={id}>
              <AdvancedMarkerWithRef
                // onMarkerClick={(marker) => onMarkerClick(id, marker)}
                onMarkerClick={markerClickHandlers[id]}
                onMouseEnter={() => onMouseEnter(id)}
                onMouseLeave={onMouseLeave}
                key={id}
                zIndex={zIndex}
                className='custom-marker'
                style={{
                  transform: `scale(${
                    [hoverId, selectedId].includes(id) ? 1.3 : 1
                  })`,
                  transformOrigin:
                    AdvancedMarkerAnchorPoint['BOTTOM'].join(' '),
                }}
                position={position}>
                <Pin
                  background={selectedId === id ? '#22ccff' : null}
                  borderColor={selectedId === id ? '#1e89a1' : null}
                  glyphColor={selectedId === id ? '#0f677a' : null}
                />
              </AdvancedMarkerWithRef>
              <InfoWindow
                anchor={position}
                pixelOffset={[0, -2]}
                // Optionally add a close button handler if you want to allow closing
              >
                <h2>Marker {id}</h2>
                <p>Some arbitrary html to be rendered into the InfoWindow.</p>
              </InfoWindow>
            </Fragment>
          );
        }

        if (type === 'html') {
          return (
            <React.Fragment key={id}>
              <AdvancedMarkerWithRef
                position={position}
                zIndex={zIndex}
                anchorPoint={AdvancedMarkerAnchorPoint[anchorPoint]}
                className='custom-marker'
                style={{
                  transform: `scale(${
                    [hoverId, selectedId].includes(id) ? 1.3 : 1
                  })`,
                  transformOrigin:
                    AdvancedMarkerAnchorPoint[anchorPoint].join(' '),
                }}
                onMarkerClick={(marker) => onMarkerClick(id, marker)}
                onMouseEnter={() => onMouseEnter(id)}
                collisionBehavior={
                  CollisionBehavior.OPTIONAL_AND_HIDES_LOWER_PRIORITY
                }
                onMouseLeave={onMouseLeave}>
                <div
                  className={`custom-html-content ${
                    selectedId === id ? 'selected' : ''
                  }`}></div>
              </AdvancedMarkerWithRef>

              {/* anchor point visualization marker */}
              <AdvancedMarkerWithRef
                onMarkerClick={(marker) => onMarkerClick(id, marker)}
                zIndex={zIndex + 1}
                onMouseEnter={() => onMouseEnter(id)}
                onMouseLeave={onMouseLeave}
                anchorPoint={AdvancedMarkerAnchorPoint.CENTER}
                position={position}>
                <div className='visualization-marker'></div>
              </AdvancedMarkerWithRef>
            </React.Fragment>
          );
        }
      })}

      {/* {infoWindowShown && selectedMarker && (
        <InfoWindow
          anchor={selectedMarker}
          pixelOffset={[0, -2]}
          onCloseClick={onInfowindowCloseClick}>
          <h2>Marker {selectedId}</h2>
          <p>Some arbitrary html to be rendered into the InfoWindow.</p>
        </InfoWindow>
      )} */}
    </>
  );
}

export function AdvancedMarkerWithRef(props) {
  const { children, onMarkerClick, ...advancedMarkerProps } = props;
  const [markerRef, marker] = useAdvancedMarkerRef();

  // Use useCallback to memoize the handler
  const handleClick = useCallback(() => {
    if (onMarkerClick && marker) {
      onMarkerClick(marker);
    }
  }, [onMarkerClick, marker]);

  return (
    <AdvancedMarker
      onClick={handleClick}
      ref={markerRef}
      {...advancedMarkerProps}>
      {children}
    </AdvancedMarker>
  );
}
