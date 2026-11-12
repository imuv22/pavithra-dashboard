
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from '@mui/material/styles';
import { Box } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { getTestimonials } from '../../redux/appearanceSlice';
import productStyle from '../product/product.module.css';

const CustomAccordion = styled(Accordion)(({ theme }) => ({
    backgroundColor: '#fff',
    boxShadow: 'none',
    border: '1px solid #E0E2E7',
    borderRadius: '8px !important',
    width: '70%',
    maxWidth: '100%',
    overflow: 'hidden',

    [theme.breakpoints.down('md')]: {
        width: '100%',
    },

    '&:before': {
        display: 'none',
    },
}));

export default function ViewTestimonials() {
    const dispatch = useDispatch();

    const { testimonialsData } = useSelector(
        (state) => state.appearance
    );

    const viewTestimonials = testimonialsData?.data;

    React.useEffect(() => {
        dispatch(getTestimonials());
    }, [dispatch]);

    return (
        <Box
            sx={{
                marginTop: { xs: 2, sm: 2.5 },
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
                        minHeight: { xs: 48, sm: 56 },
                        px: { xs: 1.5, sm: 2 },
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
                        Happy Clients
                    </Typography>
                </AccordionSummary>

                <Box
                    sx={{
                        mx: { xs: 1.5, sm: 2.5 },
                        mb: { xs: 2, sm: 2.5 },
                        width: 'auto',
                        minWidth: 0,
                        boxSizing: 'border-box',
                    }}
                >
                    <Typography
                        component="label"
                        className={productStyle.label}
                        sx={{
                            display: 'block',
                            mb: 1,
                            fontSize: { xs: '13px', sm: '14px' },
                        }}
                    >
                        Photos
                    </Typography>

                    <Box
                        className={productStyle.imageUpload1test}
                        sx={{
                            width: '100%',
                            maxWidth: '100%',
                            boxSizing: 'border-box',
                            overflow: 'hidden',
                        }}
                    >
                        <Box
                            className={productStyle.imageViewtest}
                            sx={{
                                width: '100%',
                                maxWidth: '100%',
                                boxSizing: 'border-box',
                            }}
                        >
                            {viewTestimonials?.image?.length > 0 ? (
                                <Box
                                    className={productStyle.imageContainertest}
                                    sx={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: { xs: 1, sm: 2 },
                                        width: '100%',
                                        maxWidth: '100%',
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    {viewTestimonials.image.map((img, imgIndex) => (
                                        <Box
                                            key={imgIndex}
                                            className={productStyle.imageWrappertest}
                                            sx={{
                                                maxWidth: '100%',
                                                boxSizing: 'border-box',
                                            }}
                                        >
                                            <Box
                                                component="img"
                                                src={img}
                                                alt={`Client ${imgIndex + 1}`}
                                                className={productStyle.inventoryImagetest}
                                                sx={{
                                                    display: 'block',
                                                    maxWidth: '100%',
                                                    height: 'auto',
                                                    objectFit: 'contain',
                                                }}
                                            />
                                        </Box>
                                    ))}
                                </Box>
                            ) : (
                                <Typography
                                    sx={{
                                        fontSize: { xs: '13px', sm: '14px' },
                                        color: '#666',
                                        py: 1,
                                    }}
                                >
                                    No Clients
                                </Typography>
                            )}
                        </Box>
                    </Box>
                </Box>
            </CustomAccordion>
        </Box>
    );
}
