
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from "@mui/material/styles";
import { Box, CircularProgress, TextField } from '@mui/material';
import { TextArea, TextInput } from '../../MaterialsUI';
import productStyle from '../product/product.module.css';
import { useDispatch, useSelector } from 'react-redux';
import { getAboutus } from '../../redux/appearanceSlice';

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

export default function ViewAboutUs() {
    const dispatch = useDispatch();

    const { aboutUsData, isLoading } = useSelector(
        (state) => state.appearance
    );

    const viewAboutus = aboutUsData?.data;

    React.useEffect(() => {
        dispatch(getAboutus());
    }, [dispatch]);

    if (isLoading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: 3,
                    minHeight: '150px',
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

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
                        About Us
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
                    {/* Title */}
                    <Box sx={{ marginBottom: '10px', width: '100%' }}>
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
                            Title
                        </Typography>

                        <TextField
                            placeholder="Enter"
                            type="text"
                            value={viewAboutus?.title || ''}
                            disabled
                            fullWidth
                            sx={{
                                ...TextInput,
                                width: '100%',
                                '& .MuiInputBase-root': {
                                    ...TextInput['& .MuiInputBase-root'],
                                    boxSizing: 'border-box',
                                },
                            }}
                        />
                    </Box>

                    {/* Description */}
                    <Box sx={{ marginBottom: '10px', width: '100%' }}>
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
                            placeholder="Enter"
                            type="text"
                            value={viewAboutus?.description || ''}
                            sx={{
                                ...TextArea,
                                width: '100%',
                                boxSizing: 'border-box',
                            }}
                            multiline
                            rows={4}
                            disabled
                        />
                    </Box>

                    {/* Images */}
                    <Box
                        sx={{
                            marginBottom: '10px',
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            flexWrap: 'wrap',
                            gap: { xs: 2, sm: 2.5 },
                            alignItems: 'flex-start',
                            width: '100%',
                        }}
                    >
                        {/* Image 1 */}
                        <Box
                            sx={{
                                width: { xs: '100%', sm: 'auto' },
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
                                Image 1
                            </Typography>

                            <Box
                                className={productStyle.imageUpload1}
                                sx={{
                                    width: { xs: '100%', sm: '225px' },
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <Box
                                    className={productStyle.imageView}
                                    sx={{
                                        width: '100%',
                                        maxWidth: '225px',
                                        height: { xs: 'auto', sm: '200px' },
                                        aspectRatio: { xs: '5 / 4', sm: 'auto' },
                                        overflow: 'hidden',
                                    }}
                                >
                                    {viewAboutus?.image1 && (
                                        <img
                                            src={viewAboutus.image1}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                                display: 'block',
                                            }}
                                            alt="About Us image 1"
                                        />
                                    )}
                                </Box>
                            </Box>
                        </Box>

                        {/* Image 2 */}
                        <Box
                            sx={{
                                width: { xs: '100%', sm: 'auto' },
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
                                Image 2
                            </Typography>

                            <Box
                                className={productStyle.imageUpload1}
                                sx={{
                                    width: { xs: '100%', sm: '225px' },
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <Box
                                    className={productStyle.imageView}
                                    sx={{
                                        width: '100%',
                                        maxWidth: '225px',
                                        height: { xs: 'auto', sm: '200px' },
                                        aspectRatio: { xs: '5 / 4', sm: 'auto' },
                                        overflow: 'hidden',
                                    }}
                                >
                                    {viewAboutus?.image2 && (
                                        <img
                                            src={viewAboutus.image2}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                                display: 'block',
                                            }}
                                            alt="About Us image 2"
                                        />
                                    )}
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </AccordionDetails>
            </CustomAccordion>
        </Box>
    );
}
