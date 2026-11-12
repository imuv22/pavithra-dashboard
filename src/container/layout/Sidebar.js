import React, { useEffect, useState } from 'react';
import Styles from './layout.module.css';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    CategoryInActive,
    DashboardActive,
    SettingIcon,
    Drop,
    ProductInActive,
    OrdersInActive,
    CustomersInActive,
    AppearanceInActive,
    Notification,
    CountryIcon
} from '../../svg';
import { useDispatch, useSelector } from 'react-redux';
import { getNotification } from '../../redux/notificationSlice';

const Sidebar = ({ open, onClose }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const [path, setPath] = useState('');
    const [subpath, setSubpath] = useState('');

    const pathname = location.pathname.split('/')[1];
    const subpathname = location.pathname.split('/')[2];

    const { unReadedNotifications } = useSelector(
        (state) => state.notification
    );

    useEffect(() => {
        dispatch(getNotification());
    }, [dispatch]);

    useEffect(() => {
        setPath(pathname);
        setSubpath(subpathname);
    }, [pathname, subpathname]);

    // Function to format the notification count
    const getDisplayCount = (count) => {
        if (count > 9999) return '9999+';
        if (count > 999) return '999+';
        if (count > 99) return '99+';
        if (count > 9) return '9+';
        return count;
    };

    return (
        <div className={`${Styles.sideMenuBar} ${open ? Styles.sideMenuOpen : ''}`}>
            <section
                className={Styles.left}
                onClick={() => onClose && onClose()}
            >

                {/* Logo */}
                <div
                    className={Styles.logo}
                    onClick={() => navigate('/dashboard')}
                >
                    <img
                        src="/pavithrajewelslogo.png"
                        alt="logo"
                    />
                </div>

                {/* Dashboard */}
                <div
                    onClick={() => navigate('/dashboard')}
                    className={
                        path === 'dashboard'
                            ? `${Styles.width} ${Styles.active}`
                            : Styles.width
                    }
                >
                    <div>
                        <div style={{ width: 30, marginTop: 5 }}>
                            <DashboardActive
                                color={
                                    path === 'dashboard'
                                        ? '#fff'
                                        : '#858D9D'
                                }
                            />
                        </div>

                        <div
                            className={Styles.dashboardText}
                            style={
                                path === 'dashboard'
                                    ? { color: '#fff' }
                                    : {}
                            }
                        >
                            Dashboard
                        </div>
                    </div>
                </div>

                {/* Categories */}
                <div
                    onClick={() => navigate('/categories/Categories')}
                    className={
                        path === 'categories'
                            ? `${Styles.width} ${Styles.active}`
                            : Styles.width
                    }
                >
                    <div>
                        <div style={{ width: 30, marginTop: 5 }}>
                            <CategoryInActive
                                color={
                                    path === 'categories'
                                        ? '#fff'
                                        : '#858D9D'
                                }
                                outline={
                                    path === 'categories'
                                        ? '#E87819'
                                        : '#fff'
                                }
                            />
                        </div>

                        <p
                            className={Styles.dashboardText}
                            style={
                                path === 'categories'
                                    ? { color: '#fff' }
                                    : {}
                            }
                        >
                            Categories
                        </p>
                    </div>

                    {path === 'categories' ? (
                        <div>
                            <Drop color="#fff" />
                        </div>
                    ) : (
                        <Drop color="#858D9D" />
                    )}
                </div>

                {/* Categories Submenu */}
                {path === 'categories' && (
                    <div className={Styles.subpaths}>
                        <div
                            onClick={() =>
                                navigate('/categories/Categories')
                            }
                            className={
                                subpath === 'Categories'
                                    ? Styles.submenu
                                    : Styles.menuText
                            }
                        >
                            Category
                        </div>

                        <div
                            onClick={() =>
                                navigate('/categories/Subcategories')
                            }
                            className={
                                subpath === 'Subcategories'
                                    ? Styles.submenu
                                    : Styles.menuText
                            }
                        >
                            Subcategory
                        </div>
                    </div>
                )}

                {/* Products */}
                <div
                    onClick={() => navigate('/product/Product')}
                    className={
                        path === 'product'
                            ? `${Styles.width} ${Styles.active}`
                            : Styles.width
                    }
                >
                    <div>
                        <div style={{ width: 30, marginTop: 5 }}>
                            <ProductInActive
                                color={
                                    path === 'product'
                                        ? '#fff'
                                        : '#858D9D'
                                }
                                outline={
                                    path === 'product'
                                        ? '#E87819'
                                        : '#fff'
                                }
                            />
                        </div>

                        <p
                            className={Styles.dashboardText}
                            style={
                                path === 'product'
                                    ? { color: '#fff' }
                                    : {}
                            }
                        >
                            Products
                        </p>
                    </div>
                </div>

                {/* Orders */}
                <div
                    onClick={() => navigate('/orders/Orders')}
                    className={
                        path === 'orders'
                            ? `${Styles.width} ${Styles.active}`
                            : Styles.width
                    }
                >
                    <div>
                        <div style={{ width: 30, marginTop: 5 }}>
                            <OrdersInActive
                                color={
                                    path === 'orders'
                                        ? '#fff'
                                        : '#858D9D'
                                }
                                outline={
                                    path === 'orders'
                                        ? '#E87819'
                                        : '#fff'
                                }
                            />
                        </div>

                        <p
                            className={Styles.dashboardText}
                            style={
                                path === 'orders'
                                    ? { color: '#fff' }
                                    : {}
                            }
                        >
                            Orders
                        </p>
                    </div>
                </div>

                {/* Customers */}
                <div
                    onClick={() => navigate('/customer/Customers')}
                    className={
                        path === 'customer'
                            ? `${Styles.width} ${Styles.active}`
                            : Styles.width
                    }
                >
                    <div>
                        <div style={{ width: 30, marginTop: 5 }}>
                            <CustomersInActive
                                color={
                                    path === 'customer'
                                        ? '#fff'
                                        : '#858D9D'
                                }
                                outline={
                                    path === 'customer'
                                        ? '#fff'
                                        : '#757589'
                                }
                            />
                        </div>

                        <p
                            className={Styles.dashboardText}
                            style={
                                path === 'customer'
                                    ? { color: '#fff' }
                                    : {}
                            }
                        >
                            Customers
                        </p>
                    </div>
                </div>

                {/* Appearance */}
                <div
                    onClick={() =>
                        navigate('/appearance/Appearance')
                    }
                    className={
                        path === 'appearance'
                            ? `${Styles.width} ${Styles.active}`
                            : Styles.width
                    }
                >
                    <div>
                        <div style={{ width: 30, marginTop: 5 }}>
                            <AppearanceInActive
                                color={
                                    path === 'appearance'
                                        ? '#fff'
                                        : '#858D9D'
                                }
                                outline={
                                    path === 'appearance'
                                        ? '#E87819'
                                        : '#fff'
                                }
                            />
                        </div>

                        <p
                            className={Styles.dashboardText}
                            style={
                                path === 'appearance'
                                    ? { color: '#fff' }
                                    : {}
                            }
                        >
                            Appearance
                        </p>
                    </div>
                </div>

                {/* Country */}
                <div
                    onClick={() => navigate('/country/Country')}
                    className={
                        path === 'country'
                            ? `${Styles.width} ${Styles.active}`
                            : Styles.width
                    }
                >
                    <div>
                        <div style={{ width: 30, marginTop: 5 }}>
                            <CountryIcon
                                color={
                                    path === 'country'
                                        ? '#fff'
                                        : '#858D9D'
                                }
                                outline={
                                    path === 'country'
                                        ? '#E87819'
                                        : '#fff'
                                }
                            />
                        </div>

                        <p
                            className={Styles.dashboardText}
                            style={
                                path === 'country'
                                    ? { color: '#fff' }
                                    : {}
                            }
                        >
                            Country
                        </p>
                    </div>
                </div>

                {/* Terms & Condition */}
                <div
                    onClick={() =>
                        navigate(
                            '/termsAndCondition/AddTermsCondition'
                        )
                    }
                    className={
                        path === 'termsAndCondition'
                            ? `${Styles.width} ${Styles.active}`
                            : Styles.width
                    }
                >
                    <div>
                        <div style={{ width: 30, marginTop: 5 }}>
                            <ProductInActive
                                color={
                                    path === 'termsAndCondition'
                                        ? '#fff'
                                        : '#858D9D'
                                }
                                outline={
                                    path === 'termsAndCondition'
                                        ? '#E87819'
                                        : '#fff'
                                }
                            />
                        </div>

                        <p
                            className={Styles.dashboardText}
                            style={
                                path === 'termsAndCondition'
                                    ? { color: '#fff' }
                                    : {}
                            }
                        >
                            Terms&Condition
                        </p>
                    </div>
                </div>

                {/* Notifications */}
                <div
                    onClick={() =>
                        navigate('/notification/Notifications')
                    }
                    className={
                        path === 'notification'
                            ? `${Styles.width} ${Styles.active}`
                            : Styles.width
                    }
                >
                    <div>
                        {path === 'notification' ? (
                            <div
                                style={{
                                    width: 30,
                                    marginTop: 5,
                                    position: 'relative'
                                }}
                            >
                                {unReadedNotifications &&
                                    unReadedNotifications > 0 && (
                                        <div
                                            style={{
                                                position: 'absolute',
                                                top: -5,
                                                right: -2,
                                                background: '#fff',
                                                color: '#161515',
                                                fontSize: 9,
                                                borderRadius: '50%',
                                                minWidth: 15,
                                                minHeight: 15,
                                                textAlign: 'center',
                                                zIndex: 1,
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                padding: 2
                                            }}
                                        >
                                            {getDisplayCount(
                                                unReadedNotifications
                                            )}
                                        </div>
                                    )}

                                <Notification
                                    color="#fff"
                                    outline="#fff"
                                />
                            </div>
                        ) : (
                            <div
                                style={{
                                    width: 30,
                                    marginTop: 5,
                                    position: 'relative'
                                }}
                            >
                                {unReadedNotifications &&
                                    unReadedNotifications > 0 && (
                                        <div
                                            style={{
                                                position: 'absolute',
                                                top: -5,
                                                right: -2,
                                                background: 'red',
                                                color: 'white',
                                                fontSize: 10,
                                                borderRadius: '50%',
                                                minWidth: 15,
                                                minHeight: 15,
                                                textAlign: 'center',
                                                zIndex: 1,
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                padding: 2
                                            }}
                                        >
                                            {getDisplayCount(
                                                unReadedNotifications
                                            )}
                                        </div>
                                    )}

                                <Notification
                                    outline="#858D9D"
                                    color="#858D9D"
                                />
                            </div>
                        )}

                        <p
                            className={Styles.dashboardText}
                            style={
                                path === 'notification'
                                    ? { color: '#fff' }
                                    : {}
                            }
                        >
                            Notification
                        </p>
                    </div>
                </div>

                {/* Settings */}
                <div
                    onClick={() =>
                        navigate('/settings/EditProfile')
                    }
                    className={
                        path === 'settings'
                            ? `${Styles.width} ${Styles.active}`
                            : Styles.width
                    }
                >
                    <div>
                        <div style={{ width: 30, marginTop: 5 }}>
                            <SettingIcon
                                color={
                                    path === 'settings'
                                        ? '#E87819'
                                        : '#858D9D'
                                }
                                outline={
                                    path === 'settings'
                                        ? '#fff'
                                        : '#858D9D'
                                }
                            />
                        </div>

                        <p
                            className={Styles.dashboardText}
                            style={
                                path === 'settings'
                                    ? { color: '#fff' }
                                    : {}
                            }
                        >
                            Settings
                        </p>
                    </div>
                </div>

            </section>
        </div>
    );
};

export default Sidebar;