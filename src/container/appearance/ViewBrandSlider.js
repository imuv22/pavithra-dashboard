
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from "@mui/material/styles";
import { Box, CircularProgress, TextField } from '@mui/material';
import { TextInput } from '../../MaterialsUI';
import { useDispatch, useSelector } from 'react-redux';
import { getBrandSlider } from '../../redux/appearanceSlice';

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

export default function ViewBrandSlider() {
    const dispatch = useDispatch();

    const { brandSliderData, isLoading } = useSelector(
        (state) => state.appearance
    );

    React.useEffect(() => {
        dispatch(getBrandSlider());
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
                            margin: { xs: '10px 0', sm: '16px 0' },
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
                        Brand Slider
                    </Typography>
                </AccordionSummary>

                <AccordionDetails
                    sx={{
                        backgroundColor: '#F8F9FF',
                        height: 'fit-content',
                        padding: { xs: '14px 12px', sm: '18px 29px' },
                        margin: { xs: '0 8px 12px', sm: '0 20px 20px 19px' },
                        boxSizing: 'border-box',
                        width: 'auto',
                        overflow: 'hidden',
                    }}
                >
                    <Box
                        sx={{
                            marginBottom: '10px',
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
                                marginBottom: 1,
                            }}
                        >
                            Brand Name
                        </Typography>

                        {isLoading ? (
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: 2,
                                    minHeight: '80px',
                                }}
                            >
                                <CircularProgress />
                            </Box>
                        ) : (
                            <>
                                {brandSliderData?.length > 0 ? (
                                    brandSliderData.map((item, index) => (
                                        <Box
                                            key={index}
                                            sx={{
                                                display: 'flex',
                                                flexDirection: {
                                                    xs: 'column',
                                                    sm: 'row',
                                                },
                                                justifyContent: 'flex-start',
                                                alignItems: {
                                                    xs: 'stretch',
                                                    sm: 'center',
                                                },
                                                gap: '10px',
                                                marginBottom: '10px',
                                                width: '100%',
                                            }}
                                        >
                                            <TextField
                                                placeholder="Enter"
                                                type="text"
                                                name="name"
                                                value={item}
                                                sx={{
                                                    ...TextInput,
                                                    width: '100%',
                                                    maxWidth: '100%',
                                                    boxSizing: 'border-box',
                                                }}
                                                fullWidth
                                                disabled
                                            />
                                        </Box>
                                    ))
                                ) : (
                                    <Typography
                                        sx={{
                                            fontSize: '14px',
                                            fontFamily: 'Public Sans',
                                            color: '#777980',
                                            py: 1,
                                        }}
                                    >
                                        Brands are not available
                                    </Typography>
                                )}
                            </>
                        )}
                    </Box>
                </AccordionDetails>
            </CustomAccordion>
        </Box>
    );
}
