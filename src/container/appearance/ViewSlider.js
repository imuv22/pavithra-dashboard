
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from '@mui/material/styles';
import { Box, CircularProgress, TextField } from '@mui/material';

import { InputURL, TextArea, TextInput } from '../../MaterialsUI';
import appearancStyle from './appearance.module.css';
import productStyle from '../product/product.module.css';

import { useDispatch, useSelector } from 'react-redux';
import { getSliders } from '../../redux/appearanceSlice';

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

export default function ViewSlider() {
    const dispatch = useDispatch();

    const { slidersData, isLoading } = useSelector(
        (state) => state.appearance
    );

    const viewSlider = slidersData?.data?.sliders;

    React.useEffect(() => {
        dispatch(getSliders());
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
                        Sliders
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
                        {viewSlider?.length > 0 ? (
                            viewSlider.map((slider, index) => (
                                <AccordionDetails
                                    key={slider._id || index}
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
                                    {/* Slider Title */}
                                    <Box
                                        sx={{
                                            marginBottom: '12px',
                                            width: '100%',
                                        }}
                                    >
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
                                            Slider {index + 1}
                                        </Typography>

                                        <TextField
                                            fullWidth
                                            placeholder="Enter"
                                            type="text"
                                            name={`sliders[${index}].title`}
                                            value={slider.title || ''}
                                            disabled
                                            sx={{
                                                ...TextInput,
                                                width: '100%',
                                            }}
                                        />
                                    </Box>

                                    {/* Description */}
                                    <Box
                                        sx={{
                                            marginBottom: '12px',
                                            width: '100%',
                                        }}
                                    >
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
                                            Description
                                        </Typography>

                                        <TextField
                                            fullWidth
                                            multiline
                                            rows={4}
                                            placeholder="Enter"
                                            type="text"
                                            name={`sliders[${index}].description`}
                                            value={slider.description || ''}
                                            sx={{
                                                ...TextArea,
                                                width: '100%',
                                            }}
                                            disabled
                                        />
                                    </Box>

                                    {/* Slider Image */}
                                    <Box
                                        sx={{
                                            marginBottom: '12px',
                                            width: '100%',
                                        }}
                                    >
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
                                            Slider {index + 1} Image
                                        </Typography>

                                        <Box
                                            className={productStyle.imageUpload1}
                                            sx={{
                                                width: '100%',
                                                maxWidth: '100%',
                                                boxSizing: 'border-box',
                                                overflow: 'hidden',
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
                                                    src={slider.image}
                                                    alt="sliderImage"
                                                    sx={{
                                                        display: 'block',
                                                        width: '100%',
                                                        maxWidth: {
                                                            xs: '100%',
                                                            sm: '200px',
                                                        },
                                                        height: 'auto',
                                                        aspectRatio: '1 / 1',
                                                        objectFit: 'cover',
                                                        borderRadius: '4px',
                                                    }}
                                                />
                                            </Box>
                                        </Box>
                                    </Box>

                                    {/* Button Link */}
                                    <Box
                                        sx={{
                                            width: '100%',
                                            minWidth: 0,
                                        }}
                                    >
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
                                                    name={`sliders[${index}].buttonText`}
                                                    value={slider.buttonText || ''}
                                                    disabled
                                                    sx={{
                                                        ...TextInput,
                                                        width: '100%',
                                                    }}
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
                                                    name={`sliders[${index}].buttonLink`}
                                                    value={slider.buttonLink || ''}
                                                    disabled
                                                    sx={{
                                                        ...InputURL,
                                                        width: '100%',
                                                        minWidth: 0,
                                                    }}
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
                                Sliders not found
                            </Box>
                        )}
                    </>
                )}
            </CustomAccordion>
        </Box>
    );
}
