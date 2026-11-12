
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import layoutStyle from './layout.module.css';
import Header from './Header';
import { useDispatch, useSelector } from 'react-redux';
import { getProfile, setToken } from '../../redux/userSlice';
import Loader from './Loader';

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const path = location.pathname.split('/')[1];
  const pathName = location.pathname;
  const token = localStorage.getItem('token');

  const { isLoggedIn } = useSelector(state => state.user);

  const callbackUrl = new URLSearchParams(location.search).get('callbackUrl');

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        dispatch(setToken(token));

        try {
          await dispatch(getProfile()).unwrap();
        } catch (error) {
          console.error('Failed to get profile:', error);
        }
      }

      setIsCheckingAuth(false);
    };

    checkAuth();
  }, [dispatch, token]);

  // Handle authentication and navigation
  useEffect(() => {
    if (isCheckingAuth) return;

    if (isLoggedIn) {
      if (path === '' || path === 'login') {
        if (callbackUrl) {
          navigate(callbackUrl);
          return;
        }

        navigate('/dashboard');
      }
    } else {
      if (path === '' || path === 'login') {
        return;
      }

      if (callbackUrl) {
        navigate(`/?callbackUrl=${callbackUrl}`);
        return;
      }

      if (pathName !== '/') {
        navigate(`/?callbackUrl=${location.pathname}`);
        return;
      }

      navigate('/');
    }
  }, [
    path,
    isLoggedIn,
    pathName,
    callbackUrl,
    location,
    navigate,
    isCheckingAuth
  ]);

  // Close sidebar whenever the route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathName]);

  // Close sidebar when switching to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 991) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
    };
  }, []);

  if (isCheckingAuth) {
    return <Loader />;
  }

  return (
    <div className={layoutStyle.mainContainer}>
      {path === '' || path === 'login' ? (
        children
      ) : (
        <>
          <Header onMenuClick={() => setSidebarOpen(true)}>
            {children}
          </Header>

          <Sidebar
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          {sidebarOpen && (
            <div
              className={layoutStyle.backdrop}
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
            />
          )}
        </>
      )}
    </div>
  );
};

export default Layout;
