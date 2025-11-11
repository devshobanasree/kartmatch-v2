'use client';

import configs from '@/configs';
import { debounce } from 'lodash';
import { useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import toast from 'react-hot-toast';

const LocateContext = createContext();

export default function LocateContextProvider({ children }) {
  const [vendorData, setVendorData] = useState([]);
  const [userLocation, setUserLocation] = useState({
    // lat: 47.53, // Default to San Francisco Center
    // lng: -122.34,
    // lat: 20.5937, // Default to India Center
    // lng: 78.9629,
    lat: 22.5744,
    lng: 88.3629, // Default to Kolkata
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [radiusType, setRadiusType] = useState('5km');
  const [customRadius, setCustomRadius] = useState(20); // Default to 20km in meters
  const [radiusInputValue, setRadiusInputValue] = useState('5');
  const [isFiltersVisible, setIsFiltersVisible] = useState(false);
  const [appliedRadius, setAppliedRadius] = useState(20);
  const [mapTheme, setMapTheme] = useState('FOLLOW_SYSTEM');

  // Marker states
  const [hoverId, setHoverId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [anchorPoint, setAnchorPoint] = useState('BOTTOM');
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [infoWindowShown, setInfoWindowShown] = useState(false);
  const selectedIdRef = useRef(selectedId);

  const router = useRouter();

  function gettingUserLocationError(watchId, error) {
    navigator.geolocation.clearWatch(watchId);
    toast.error('Error getting user location: ' + error.message, {
      duration: 5000,
      position: 'top-center',
    });
    // router.replace('/'); // Redirect to home if location fails
    console.error('Error getting location:', error.message);
  }

  // Handle change of radius type
  function handleRadiusTypeChange(e) {
    const value = e.target.value;
    if (['5km', '10km', 'custom'].includes(value)) {
      setRadiusType(value);
    }
  }

  // Handle custom radius change
  function handleCustomRadiusChange(value) {
    setCustomRadius(value); // Make sure value is number
  }

  // Handle radius input change (for manual number input)
  function handleRadiusInputChange(value) {
    setRadiusInputValue(value); // Update the value of input
  }

  // Apply custom radius input
  function applyCustomRadiusInput() {
    const parsed = parseFloat(radiusInputValue);
    if (!isNaN(parsed)) {
      setCustomRadius(parsed);
    }
  }

  // Apply radius input on key press (Enter)
  function handleRadiusInputKeyPress(e) {
    // if (e.key === "Enter") {
    applyCustomRadiusInput();
    // }
  }

  function handleMapThemeChange(theme) {
    setMapTheme(theme);
    toast.success(`Map theme changed to ${theme}`);
  }

  // Fetch vendors nearby based on location
  async function fetchVendors() {
    if (!userLocation) return;
    const radius =
      radiusType === 'custom' ? customRadius : radiusType === '10km' ? 10 : 5;
    setAppliedRadius(radius);
    try {
      const response = await fetch(
        `${configs.API_BASE_URL}/api/nearby?lat=${userLocation.lat}&lng=${userLocation.lng}&radius=${radius}`
      );
      const data = await response.json();
      // console.log('Data vendor', data);
      if (data.success) {
        setVendorData(data.data);
      }
    } catch (err) {
      console.error('Error fetching vendors:', err);
    }
  }

  const debouncedFetchVendors = useCallback(
    debounce(() => {
      fetchVendors();
    }, 500),
    [userLocation, radiusType, customRadius]
  );

  // Get user location on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (navigator.geolocation) {
      const watchId = navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          toast.success('User location set:', {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },

        // fetch vendors after getting user location

        (error) => gettingUserLocationError(watchId, error),
        {
          enableHighAccuracy: false,
          timeout: 10000, // 10 seconds
          maximumAge: 0, // No cached location
        }
      );
    }
  }, []);

  // Fetch vendors once location is set
  // useEffect(() => {
  //        if (userLocation) {
  //         fetchVendors();
  //        }
  //     }, [radiusType, customRadius]);

  useEffect(() => {
    if (userLocation) {
      debouncedFetchVendors();
    }
  }, [radiusType, customRadius, debouncedFetchVendors]);

  useEffect(() => {
    if (userLocation && !appliedRadius) {
      setAppliedRadius(5); // default radius
    }
  }, [userLocation]);

  // Filter vendors based on search
  const debouncedSearch = useCallback(
    debounce((query, vendorList) => {
      if (!query) {
        fetchVendors();
      } else {
        const filtered = vendorList.filter(
          (vendor) =>
            vendor.name.toLowerCase().includes(query.toLowerCase()) ||
            vendor.foodItems.some((item) =>
              item.toLowerCase().includes(query.toLowerCase())
            )
        );
        setVendorData(filtered);
      }
    }, 300),
    [fetchVendors]
  );

  useEffect(() => {
    debouncedSearch(searchQuery, vendorData);
  }, [searchQuery]);

  // Marker
  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const handleMouseEnter = useCallback((id) => setHoverId(id), []);
  const handleMouseLeave = useCallback(() => setHoverId(null), []);
  const handleMarkerClick = useCallback((id, marker) => {
    setSelectedId(id);

    if (marker) {
      setSelectedMarker(marker);
    }

    // if (id !== selectedId) {
    //   setInfoWindowShown(true);
    // } else {
    //   setInfoWindowShown((isShown) => !isShown);
    // }
    // setInfoWindowShown((isShown) => (id !== selectedId ? true : !isShown));
    // setInfoWindowShown(true);
    setInfoWindowShown((isShown) =>
      id !== selectedIdRef.current ? true : !isShown
    );
  }, []);

  const handleMapClick = useCallback(() => {
    setSelectedId(null);
    setSelectedMarker(null);
    setInfoWindowShown(false);
  }, []);

  const handleInfowindowCloseClick = useCallback(
    () => setInfoWindowShown(false),
    []
  );

  const values = {
    vendorData,
    userLocation,
    onChangeUserLocation: setUserLocation,
    searchQuery,
    onChangeSearchQuery: setSearchQuery,
    radiusType,
    customRadius,
    radiusInputValue,
    isFiltersVisible,
    onFiltersVisible: setIsFiltersVisible,
    appliedRadius,
    onAppliedRadius: setAppliedRadius,
    mapTheme,
    onChangeMapTheme: handleMapThemeChange,

    // Marker handlers
    hoverId,
    selectedId,
    anchorPoint,
    selectedMarker,
    infoWindowShown,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onMarkerClick: handleMarkerClick,
    onMapClick: handleMapClick,
    onInfowindowCloseClick: handleInfowindowCloseClick,

    debouncedSearch,
    applyCustomRadiusInput,

    onChangeRadiusType: handleRadiusTypeChange,
    onChangeCustomRadius: handleCustomRadiusChange,
    onChangeRadiusInputValue: handleRadiusInputChange,
    onRadiusInputKeyPress: handleRadiusInputKeyPress,
  };

  return (
    <LocateContext.Provider value={values}>{children}</LocateContext.Provider>
  );
}

export function useLocateContext() {
  const context = useContext(LocateContext);
  if (!context) {
    throw new Error('useLocate must be used within a LocateContextProvider');
  }
  return context;
}
