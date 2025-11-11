// 'use client';

// import configs from '@/configs';
// import { useEffect, useState } from 'react';
// import { FaHotel } from 'react-icons/fa';
// import { FiLoader } from 'react-icons/fi';
// import { IoShieldCheckmarkOutline } from 'react-icons/io5';
// import { PiForkKnifeBold } from 'react-icons/pi';
import SwipePreferences from '@/components/SwipePreferences';
import SwipeContextProvider from '@/contexts/SwipeContext';
import SwipeCard from '../../components/SwipeCard';

export default function Swipe() {
  // const [vendors, setVendors] = useState([]);
  // const [preferences, setPreferences] = useState([]); // Track preferences state
  // const [currentIndex, setCurrentIndex] = useState(0);
  // const [loading, setLoading] = useState(false); // Add loading state

  // const fetchVendors = async () => {
  //   setLoading(true); // Set loading to true when fetching
  //   try {
  //     const response = await fetch(
  //       `${configs.API_BASE_URL}/api/vendors/filter`,
  //       {
  //         method: 'POST',
  //         headers: { 'Content-Type': 'application/json' },
  //         body: JSON.stringify({ preferences }),
  //       }
  //     );

  //     if (response.ok) {
  //       const data = await response.json();
  //       setVendors(data.data || []);
  //       setCurrentIndex(0); // Reset index when new vendors arrive
  //     } else {
  //       console.error(
  //         'Failed to fetch vendors:',
  //         response.status,
  //         response.statusText
  //       );
  //     }
  //   } catch (err) {
  //     console.error('Error fetching vendors:', err);
  //   } finally {
  //     setLoading(false); // Set loading to false after fetch completes
  //   }
  // };

  // useEffect(() => {
  //   if (preferences.length === 2) {
  //     fetchVendors();
  //   }
  // }, [preferences]);

  // const handlePreferenceClick = (preference) => {
  //   setPreferences((prev) => {
  //     if (prev.includes(preference)) {
  //       // Deselect preference if already selected
  //       return prev.filter((item) => item !== preference);
  //     } else if (prev.length < 2) {
  //       // Add preference if fewer than 2 are selected
  //       return [...prev, preference];
  //     } else {
  //       // If 2 preferences are already selected, do nothing
  //       return prev;
  //     }
  //   });
  // };

  // const handleSkip = () => {
  //   if (currentIndex < vendors.length - 1) {
  //     setCurrentIndex(currentIndex + 1);
  //   }
  // };

  // const handleShuffle = () => {
  //     if (vendors.length > 1) {
  //         const shuffled = [...vendors].sort(() => 0.5 - Math.random());
  //         setVendors(shuffled);
  //         setCurrentIndex(0);
  //     }
  // };
  return (
    <main className='bg-gray-100 pt-28 min-h-screen w-full'>
      <div className='container mx-auto max-w-7xl px-4 2xl:px-0'>
        <div className=''>
          <div className='text-center mt-6'>
            <h1 className='text-3xl sm:text-4xl font-semibold text-[#22343DCC] font-Poppins'>
              LET'S <span className='text-[#3FA025]'>SWIPE</span>
            </h1>
            <h2 className='text-2xl sm:text-3xl mt-6 font-semibold text-[#3FA025] font-Poppins'>
              CHOOSE 2 PREFERENCES
            </h2>
          </div>

          <SwipeContextProvider>
            <SwipePreferences />
            <div className='mt-10 flex justify-center'>
              <SwipeCard />
            </div>
          </SwipeContextProvider>

          {/* Shuffle & Vendor Count */}
          {/* {vendors.length > 0 && !loading && (
                          <div className="flex flex-col md:flex-row items-center justify-between mt-10 gap-4">
                              <div className="text-base font-semibold">
                                  Vendor {currentIndex + 1} of {vendors.length}
  
                              </div>
                              <button
                                  className="px-6 py-2 bg-gradient-to-r cursor-pointer from-[#FF384A] to-[#FF5463] text-white rounded-3xl text-sm md:text-md flex items-center gap-2 drop-shadow-[0_4px_6px_rgba(255,56,74,0.5)]"
                                  onClick={handleShuffle}
                              >
                                  <IoMdShuffle size={20} /> Shuffle
                              </button>
                          </div>
                      )} */}

          {/* Swipe Card */}
          {/* <div className='mt-10 flex justify-center'>
            <SwipeContextProvider>
              <SwipeCard
              // vendors={vendors}
              // preferences={preferences}
              // currentIndex={currentIndex}
              // handleSkip={handleSkip}
              />
            </SwipeContextProvider>
          </div> */}
        </div>
      </div>
    </main>
  );
}
