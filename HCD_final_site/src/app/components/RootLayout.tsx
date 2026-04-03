import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { useUser } from '../context/UserContext';

export function RootLayout() {
  const navigate = useNavigate();
  const { userData } = useUser();

  useEffect(() => {
    // Redirect to dashboard if onboarding is complete and user is on home page
    if (userData.hasCompletedOnboarding && window.location.pathname === '/') {
      navigate('/dashboard');
    }
  }, [userData.hasCompletedOnboarding, navigate]);

  return <Outlet />;
}
