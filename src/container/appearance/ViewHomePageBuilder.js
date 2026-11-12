
import React from 'react';
import { Box, Typography } from '@mui/material';
import productStyle from '../product/product.module.css';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import { useNavigate } from 'react-router-dom';
import appearanceStyle from './appearance.module.css';

import ViewHeroBanner from './ViewHeroBanner';
import ViewCategories from './ViewCategories';
import ViewAboutUs from './ViewAboutUs';
import ViewFeaturedProducts from './ViewFeaturedProduct';
import ViewOffersBanner from './ViewOfferBanner';
import ViewTestimonials from './ViewTestimonials';
import ViewInstagram from './ViewInstagram';

// Existing imports retained for future use:
// import Testimonials from './Testimonials';
// import Counters from './Counters';
// import Instagram from './Instagram';
// import ViewSlider from './ViewSlider';
// import ViewBrandSlider from './ViewBrandSlider';
// import ViewCounters from './ViewCounters';

const ViewHomePageBuilder = () => {
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                padding: {
                    xs: '12px',
                    sm: '16px',
                    md: '20px',
                },
                paddingTop: {
                    xs: '16px',
                    sm: '24px',
                    md: '60px',
                },
                marginTop: {
                    xs: '45px',
                    sm: '50px',
                    md: '0px',
                },
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                overflowX: 'hidden',
            }}
        >
            {/* Page Header */}
            <Box
                className={productStyle.container}
                sx={{
                    paddingBottom: {
                        xs: '12px',
                        sm: '16px',
                        md: '20px',
                    },
                    display: 'flex',
                    flexDirection: {
                        xs: 'column',
                        sm: 'row',
                    },
                    justifyContent: 'space-between',
                    alignItems: {
                        xs: 'flex-start',
                        sm: 'center',
                    },
                    gap: 1.5,
                    width: '100%',
                    boxSizing: 'border-box',
                }}
            >
                <Box
                    sx={{
                        width: '100%',
                        minWidth: 0,
                    }}
                >
                    <Typography
                        component="h2"
                        className={productStyle.categoryText}
                        sx={{
                            fontSize: {
                                xs: '20px',
                                sm: '22px',
                                md: '24px',
                            },
                            lineHeight: 1.4,
                            margin: 0,
                        }}
                    >
                        Home Page Builder
                    </Typography>

                    <Box
                        sx={{
                            marginTop: 1,
                            width: '100%',
                            overflowX: 'auto',
                        }}
                    >
                        <CustomSeparator
                            dashboard="Dashboard"
                            type="Page Appearance "
                            subType="View Home Page Builder"
                        />
                    </Box>
                </Box>

                {/* Back to List */}
                <Box
                    className={appearanceStyle.backToStyle}
                    onClick={() => navigate('/appearance/Appearance')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                            navigate('/appearance/Appearance');
                        }
                    }}
                    sx={{
                        marginTop: {
                            xs: '4px',
                            sm: '10px',
                        },
                        alignSelf: {
                            xs: 'flex-start',
                            sm: 'center',
                        },
                        flexShrink: 0,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                    }}
                >
                    Back to list
                </Box>
            </Box>

            {/* Home Page Sections */}
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: {
                        xs: 1.5,
                        sm: 2,
                    },
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                }}
            >
                <ViewHeroBanner />

                <ViewCategories />

                <ViewAboutUs />

                {/* <ViewSlider /> */}

                {/* <ViewBrandSlider /> */}

                <ViewFeaturedProducts />

                <ViewOffersBanner />

                <ViewTestimonials />

                {/* <ViewCounters /> */}

                <ViewInstagram />
            </Box>
        </Box>
    );
};

export default ViewHomePageBuilder;
