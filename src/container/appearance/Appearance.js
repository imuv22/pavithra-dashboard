import React from 'react';
import productStyle from '../product/product.module.css';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import appearanceStyle from './appearance.module.css';
import { Drop, EditIcon, ViewIcon } from '../../svg';
import { useNavigate } from 'react-router-dom';

// Page rows (add more here, e.g. the Offer page, when you need them)
const PAGES = [
    {
        id: 1,
        name: 'Home Page',
        lastUpdate: '20 Dec 2024',
        viewPath: '/appearance/Appearance/ViewHomePageBuilder',
        editPath: '/appearance/Appearance/HomePageBuilder',
    },
    // {
    //     id: 2,
    //     name: 'Offer Page',
    //     lastUpdate: '23 Dec 2024',
    //     viewPath: '/appearance/Appearance/OffersPage',
    //     editPath: null,
    // },
];

const Appearance = () => {
    const navigate = useNavigate();

    return (
        <div className={appearanceStyle.appearancePage}>
            <div>
                <h2 className={productStyle.categoryText}>Page Appearance </h2>
                <CustomSeparator dashboard="Dashboard" type="Page Appearance " />
            </div>

            <div className={appearanceStyle.productStockContainer} style={{ marginTop: 10 }}>

                {/* Desktop / tablet table (unchanged layout) */}
                <div className={appearanceStyle.desktopTable}>
                    <div className={productStyle.header} style={{ paddingLeft: 20 }}>
                        <div className={appearanceStyle.idStyle}> ID </div>
                        <div className={productStyle.dropdownStyle}> <Drop color="#858D9D" /> </div>
                        <div className={appearanceStyle.pageStyle}>Page </div>
                        <div className={productStyle.dropdownStyle}> <Drop color="#858D9D" /> </div>
                        <div className={appearanceStyle.lastUpdateStyle}>Last Update</div>
                        <div className={productStyle.dropdownStyle}> <Drop color="#858D9D" /> </div>
                        <div className={appearanceStyle.actionStyle}>Action</div>
                    </div>

                    {PAGES.map((page) => (
                        <div
                            key={page.id}
                            className={appearanceStyle.info}
                            style={{ paddingLeft: 20 }}
                        >
                            <div className={appearanceStyle.idStyle}> {page.id} </div>
                            <div className={productStyle.dropdownStyle} />
                            <div className={appearanceStyle.pageStyle} style={{ color: '#1D1F2C' }}>
                                {page.name}
                            </div>
                            <div className={productStyle.dropdownStyle} />
                            <div className={appearanceStyle.lastUpdateStyle}>
                                {page.lastUpdate}
                            </div>
                            <div className={productStyle.dropdownStyle} />
                            <div className={appearanceStyle.actionStyle}>
                                <div
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => navigate(page.viewPath)}
                                >
                                    <ViewIcon />
                                </div>
                                <div
                                    style={{ marginLeft: 12, cursor: page.editPath ? 'pointer' : 'default' }}
                                    onClick={() => page.editPath && navigate(page.editPath)}
                                >
                                    <EditIcon />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Mobile cards (shown under 768px) */}
                <div className={appearanceStyle.mobileList}>
                    {PAGES.map((page) => (
                        <div key={page.id} className={appearanceStyle.mobileCard}>
                            <div className={appearanceStyle.mobileCardTop}>
                                <span className={appearanceStyle.mobilePageName}>{page.name}</span>
                                <span className={appearanceStyle.mobileIdBadge}>#{page.id}</span>
                            </div>

                            <div className={appearanceStyle.mobileDetail}>
                                <span>Last Update</span>
                                <strong>{page.lastUpdate}</strong>
                            </div>

                            <div className={appearanceStyle.mobileActions}>
                                <button type="button" onClick={() => navigate(page.viewPath)}>
                                    <ViewIcon />
                                    <span>View</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={!page.editPath}
                                    onClick={() => page.editPath && navigate(page.editPath)}
                                >
                                    <EditIcon />
                                    <span>Edit</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Appearance;