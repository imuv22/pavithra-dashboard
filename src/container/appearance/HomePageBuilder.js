
import React from 'react';
import productStyle from '../product/product.module.css';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import { useNavigate } from 'react-router-dom';
import HeroBanner from './HeroBanner';
import Categories from './Category';
import AboutUs from './AboutUs';
import Slider from './Slider';
import BrandSlider from './BrandSlider';
import FeaturedProducts from './FeaturedProducts';
import appearanceStyle from './appearance.module.css';
import OffersBanner from './OffersBanner';
import Testimonials from './Testimonials';
import Counters from './Counters';
import Instagram from './Instagram';

const HomePageBuilder = () => {
    const navigate = useNavigate();

    return (
        <div
            style={{
                padding: '20px',
                marginTop: '60px',
                width: '100%',
                boxSizing: 'border-box',
                overflowX: 'hidden',
            }}
        >
            <div
                className={productStyle.container}
                style={{
                    paddingBottom: 20,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 12,
                    width: '100%',
                    boxSizing: 'border-box',
                }}
            >
                <div style={{ minWidth: 0, flex: '1 1 250px' }}>
                    <h2 className={productStyle.categoryText}>
                        Home Page Builder
                    </h2>

                    <CustomSeparator
                        dashboard="Dashboard"
                        type="Page Appearance "
                        subType="Home Page Builder"
                    />
                </div>

                <div
                    className={appearanceStyle.backToStyle}
                    style={{
                        marginTop: 10,
                        cursor: 'pointer',
                        flexShrink: 0,
                    }}
                    onClick={() => navigate('/appearance/Appearance')}
                >
                    Back to list
                </div>
            </div>

            <div style={{ width: '100%', minWidth: 0 }}>
                <HeroBanner />
                <Categories />
                <AboutUs />

                {/* <Slider /> */}
                {/* <BrandSlider /> */}

                <FeaturedProducts />
                <OffersBanner />
                <Testimonials />

                {/* <Counters /> */}

                <Instagram />
            </div>
        </div>
    );
};

export default HomePageBuilder;
