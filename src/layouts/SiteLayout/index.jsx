import React, { useEffect } from 'react';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import useAuth from '../../hooks/useAuth';

const SiteLayout = ({ children }) => {
  const { isAuthenticated } = useAuth()
  useEffect(() => {
    console.log('isAuthenticated', isAuthenticated)
    if (isAuthenticated) {
      window.location.href = '/user/dashboard'
    }
  }, [isAuthenticated])

  return (
    <>
      {/* <SiteHeader /> */}

      {children}
      <SiteFooter />
    </>
  );
};

export default SiteLayout;
