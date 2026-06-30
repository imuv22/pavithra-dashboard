import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import layoutStyle from './layout.module.css';
import Header from './Header';
import { useDispatch, useSelector } from "react-redux"
import { getProfile, setToken } from '../../redux/userSlice';
import Loader from './Loader';

const Layout = ({ children }) => {

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [layout, setLayout] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const path = location.pathname.split('/')[1];
  const pathName = location.pathname;
  const token = localStorage.getItem("token");
  const { isLoggedIn } = useSelector(state => state.user)

  const callbackUrl = new URLSearchParams(location.search).get('callbackUrl');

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
  }, [dispatch, token])

  useEffect(() => {
    if (isCheckingAuth) return;

    if (isLoggedIn) {
      setLayout(true)
      if (path === "" || path === "login") {
        if (callbackUrl) {
          return navigate(callbackUrl)
        }
        navigate('/dashboard')
      }
    } else {
      if (path === "" || path === "login") {
        return () => { }
      }
      if (callbackUrl) {
        return navigate(`/?callbackUrl=${callbackUrl}`)
      }
      if (pathName !== "/") {
        return navigate(`/?callbackUrl=${location.pathname}`)
      }
      navigate(`/`)
    }
  }, [path, isLoggedIn, pathName, callbackUrl, location, navigate, isCheckingAuth])


  if (isCheckingAuth) {
    return (
      <Loader />
    )
  }

  return (
    <div className={layoutStyle.mainContainer}>
      {
        path === "" || path === "login" ? children
          : <>
            <Header children={children} />
            <Sidebar />
          </>
      }
    </div>
  )
}

export default Layout;