'use client';

import dynamic from 'next/dynamic';
import { PiSpinnerGapLight } from 'react-icons/pi';
import DynamicLoader from './DynamicLoader';

export const LazyPreferencesLottie = dynamic(
  () => import('./PreferencesLottie'),
  {
    ssr: false,
    loading: () => (
      <div className={'size-20 mx-auto flex items-center justify-center'}>
        <span className={'sr-only'}>Loading...</span>
        <PiSpinnerGapLight
          className={'size-4 md:size-6 lg:size-8 animate-spin'}
        />
      </div>
    ),
  }
);

export const LazyVendorLottie = dynamic(() => import('./VendorLottie'), {
  ssr: false,
  loading: () => (
    <div className={'size-20 mx-auto flex items-center justify-center'}>
      <span className={'sr-only'}>Loading...</span>
      <PiSpinnerGapLight
        className={'size-4 md:size-6 lg:size-8 animate-spin'}
      />
    </div>
  ),
});

export const LazyLocateMap = dynamic(() => import('./LocateMap'), {
  ssr: false,
  loading: () => <DynamicLoader />,
});

export const LazyLocateUs = dynamic(() => import('./LocateUs'), {
  ssr: false,
  loading: () => <DynamicLoader />,
});

export const LazyCoverImage = dynamic(() => import('./CardCoverImage'), {
  ssr: false,
  loading: () => (
    <div className={''}>
      <span className={'sr-only'}>Loading...</span>
      {/*Lets create a skeleton  */}
      <div className={'w-full h-64 bg-gray-200 animate-pulse rounded-lg'} />
    </div>
  ),
});
