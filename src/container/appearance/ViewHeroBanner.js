
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from '@mui/material/styles';
import { Box, CircularProgress, TextField } from '@mui/material';

import {
    InputURL,
    TextInput
} from '../../MaterialsUI';

import productStyle from '../product/product.module.css';
import appearancStyle from './appearance.module.css';

import { useDispatch, useSelector } from 'react-redux';
import { getHeroBanner } from '../../redux/appearanceSlice';

const CustomAccordion = styled(Accordion)(({ theme }) => ({
    backgroundColor: '#fff',
    boxShadow: 'none',
    border: '1px solid #E0E2E7',
    borderRadius: '8px !important',
    width: '70%',
    maxWidth: '100%',
    overflow: 'visible',

    [theme.breakpoints.down('md')]: {
        width: '100%',
    },

    '&:before': {
        display: 'none',
    },
}));

export default function ViewHeroBanner() {
    const dispatch = useDispatch();

    const { heroBannerData, isLoading } = useSelector(
        (state) => state.appearance
    );

    const viewHeroBanner = heroBannerData?.data?.banner;

    React.useEffect(() => {
        dispatch(getHeroBanner());
    }, [dispatch]);

    return (
        <Box
            sx={{
                marginTop: { xs: 1.5, sm: 2.5 },
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                overflowX: 'hidden',
            }}
        >
            <CustomAccordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                    sx={{
                        minHeight: { xs: 52, sm: 64 },
                        px: { xs: 1.5, sm: 2.5 },
                        '& .MuiSvgIcon-root': {
                            color: '#000000',
                        },
                        '& .MuiAccordionSummary-content': {
                            my: 1,
                        },
                    }}
                >
                    <Typography
                        component="span"
                        sx={{
                            fontWeight: 500,
                            fontFamily: 'Public Sans',
                            fontSize: { xs: '14px', sm: '16px' },
                            lineHeight: '28px',
                            letterSpacing: '0.005em',
                            textAlign: 'left',
                        }}
                    >
                        Hero Banner
                    </Typography>
                </AccordionSummary>

                {isLoading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            py: 4,
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        {viewHeroBanner?.length > 0 ? (
                            viewHeroBanner.map((banners, index) => (
                                <AccordionDetails
                                    key={banners._id || index}
                                    sx={{
                                        backgroundColor: '#F8F9FF',
                                        height: 'fit-content',
                                        boxSizing: 'border-box',
                                        width: {
                                            xs: 'calc(100% - 16px)',
                                            sm: 'calc(100% - 40px)',
                                        },
                                        padding: {
                                            xs: '14px 12px',
                                            sm: '18px 20px',
                                            md: '18px 29px',
                                        },
                                        margin: {
                                            xs: '0 8px 12px',
                                            sm: '0 20px 20px',
                                        },
                                        borderRadius: '6px',
                                        minWidth: 0,
                                    }}
                                >
                                    {/* Banner Title */}
                                    <Box sx={{ marginBottom: '12px', width: '100%' }}>
                                        <Typography
                                            sx={{
                                                fontWeight: 500,
                                                fontFamily: 'Public Sans',
                                                fontSize: '14px',
                                                lineHeight: '28px',
                                                letterSpacing: '0.005em',
                                                textAlign: 'left',
                                                color: '#777980',
                                            }}
                                        >
                                            Slider {index + 1} Title
                                        </Typography>

                                        <TextField
                                            fullWidth
                                            placeholder="Enter"
                                            type="text"
                                            name={`banner[${index}].title`}
                                            value={banners.title || ''}
                                            sx={{
                                                ...TextInput,
                                                width: '100%',
                                            }}
                                            disabled
                                        />
                                    </Box>

                                    {/* Banner Subtitle */}
                                    <Box sx={{ marginBottom: '12px', width: '100%' }}>
                                        <Typography
                                            sx={{
                                                fontWeight: 500,
                                                fontFamily: 'Public Sans',
                                                fontSize: '14px',
                                                lineHeight: '28px',
                                                letterSpacing: '0.005em',
                                                textAlign: 'left',
                                                color: '#777980',
                                            }}
                                        >
                                            Banner Subtitle
                                        </Typography>

                                        <TextField
                                            fullWidth
                                            placeholder="Enter"
                                            type="text"
                                            name={`banner[${index}].description`}
                                            value={banners.description || ''}
                                            disabled
                                            sx={{
                                                ...TextInput,
                                                width: '100%',
                                            }}
                                        />
                                    </Box>

                                    {/* Banner Image */}
                                    <Box sx={{ marginBottom: '12px', width: '100%' }}>
                                        <Typography
                                            sx={{
                                                fontWeight: 500,
                                                fontFamily: 'Public Sans',
                                                fontSize: '14px',
                                                lineHeight: '28px',
                                                letterSpacing: '0.005em',
                                                textAlign: 'left',
                                                color: '#777980',
                                            }}
                                        >
                                            Banner Image
                                        </Typography>

                                        <Box
                                            className={productStyle.imageUpload1}
                                            sx={{
                                                width: '100%',
                                                maxWidth: '100%',
                                                boxSizing: 'border-box',
                                            }}
                                        >
                                            <Box
                                                className={productStyle.imageView}
                                                sx={{
                                                    width: '100%',
                                                    maxWidth: '100%',
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                <Box
                                                    component="img"
                                                    src={banners.image}
                                                    alt="sliderImage"
                                                    sx={{
                                                        display: 'block',
                                                        width: '100%',
                                                        maxWidth: {
                                                            xs: '100%',
                                                            sm: '300px',
                                                        },
                                                        height: {
                                                            xs: 'auto',
                                                            sm: '200px',
                                                        },
                                                        aspectRatio: '3 / 2',
                                                        objectFit: 'cover',
                                                        borderRadius: '4px',
                                                    }}
                                                />
                                            </Box>
                                        </Box>
                                    </Box>

                                    {/* Button Link */}
                                    <Box sx={{ width: '100%' }}>
                                        <Typography
                                            sx={{
                                                fontWeight: 500,
                                                fontFamily: 'Public Sans',
                                                fontSize: '14px',
                                                lineHeight: '28px',
                                                letterSpacing: '0.005em',
                                                textAlign: 'left',
                                                color: '#777980',
                                            }}
                                        >
                                            Button Link
                                        </Typography>

                                        <Box
                                            sx={{
                                                marginBottom: '10px',
                                                display: 'flex',
                                                flexDirection: {
                                                    xs: 'column',
                                                    sm: 'row',
                                                },
                                                justifyContent: 'flex-start',
                                                width: '100%',
                                                alignItems: {
                                                    xs: 'stretch',
                                                    sm: 'center',
                                                },
                                                gap: '10px',
                                                minWidth: 0,
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    width: {
                                                        xs: '100%',
                                                        sm: '30%',
                                                    },
                                                    minWidth: 0,
                                                }}
                                            >
                                                <TextField
                                                    fullWidth
                                                    placeholder="Button Text"
                                                    type="text"
                                                    name={`banner[${index}].buttonText`}
                                                    value={banners.buttonText || ''}
                                                    sx={{
                                                        ...TextInput,
                                                        width: '100%',
                                                    }}
                                                    disabled
                                                />
                                            </Box>

                                            <Box
                                                sx={{
                                                    width: '100%',
                                                    minWidth: 0,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <Box
                                                    className={appearancStyle.httpsStyle}
                                                    sx={{
                                                        flexShrink: 0,
                                                        whiteSpace: 'nowrap',
                                                    }}
                                                >
                                                    https://
                                                </Box>

                                                <TextField
                                                    fullWidth
                                                    placeholder="Add Redirection Link Here"
                                                    type="text"
                                                    name={`banner[${index}].buttonLink`}
                                                    value={banners.buttonLink || ''}
                                                    sx={{
                                                        ...InputURL,
                                                        width: '100%',
                                                        minWidth: 0,
                                                    }}
                                                    disabled
                                                />
                                            </Box>
                                        </Box>
                                    </Box>
                                </AccordionDetails>
                            ))
                        ) : (
                            <Box
                                sx={{
                                    padding: { xs: 2, sm: 3 },
                                    fontSize: '14px',
                                    color: '#777980',
                                }}
                            >
                                Hero banners not found
                            </Box>
                        )}
                    </>
                )}
            </CustomAccordion>
        </Box>
    );
}
