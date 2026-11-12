
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from '@mui/material/styles';
import { Box, CircularProgress, TextField } from '@mui/material';

import { InputURL } from '../../MaterialsUI';
import appearancStyle from './appearance.module.css';
import productStyle from '../product/product.module.css';
import { useDispatch, useSelector } from 'react-redux';
import { getInstagram } from '../../redux/appearanceSlice';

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

export default function ViewInstagram() {
    const dispatch = useDispatch();

    const { instagramData, isLoading } = useSelector(
        (state) => state.appearance
    );

    const viewInsta = instagramData?.data?.instagram;

    React.useEffect(() => {
        dispatch(getInstagram());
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
                        Instagram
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
                        {viewInsta?.length > 0 ? (
                            viewInsta.map((insta, index) => (
                                <AccordionDetails
                                    key={insta._id || index}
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
                                    {/* Instagram Images */}
                                    <Box
                                        sx={{
                                            marginBottom: '16px',
                                            display: 'flex',
                                            flexDirection: {
                                                xs: 'column',
                                                sm: 'row',
                                            },
                                            gap: { xs: 2, sm: '16px' },
                                            alignItems: 'flex-start',
                                            width: '100%',
                                            minWidth: 0,
                                        }}
                                    >
                                        {/* Image 1 */}
                                        <Box
                                            sx={{
                                                width: {
                                                    xs: '100%',
                                                    sm: '50%',
                                                },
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
                                                    width: '100%',
                                                    maxWidth: '100%',
                                                    boxSizing: 'border-box',
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                <Box
                                                    component="img"
                                                    src={insta.image1}
                                                    alt="Instagram image 1"
                                                    sx={{
                                                        display: 'block',
                                                        width: '100%',
                                                        maxWidth: {
                                                            xs: '100%',
                                                            sm: '250px',
                                                        },
                                                        height: 'auto',
                                                        aspectRatio: '5 / 4',
                                                        objectFit: 'cover',
                                                        borderRadius: '4px',
                                                    }}
                                                />
                                            </Box>
                                        </Box>

                                        {/* Image 2 */}
                                        <Box
                                            sx={{
                                                width: {
                                                    xs: '100%',
                                                    sm: '50%',
                                                },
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
                                                    width: '100%',
                                                    maxWidth: '100%',
                                                    boxSizing: 'border-box',
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                <Box
                                                    component="img"
                                                    src={insta.image2}
                                                    alt="Instagram image 2"
                                                    sx={{
                                                        display: 'block',
                                                        width: '100%',
                                                        maxWidth: {
                                                            xs: '100%',
                                                            sm: '250px',
                                                        },
                                                        height: 'auto',
                                                        aspectRatio: '5 / 4',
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
                                            marginBottom: '10px',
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
                                                width: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                minWidth: 0,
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
                                                value={insta.buttonLink || ''}
                                                sx={{
                                                    ...InputURL,
                                                    width: '100%',
                                                    minWidth: 0,
                                                }}
                                                disabled
                                            />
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
                                Instagram not found
                            </Box>
                        )}
                    </>
                )}
            </CustomAccordion>
        </Box>
    );
}
