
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
import { getCounters } from '../../redux/appearanceSlice';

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

export default function ViewCounters() {
    const dispatch = useDispatch();

    const { countersData, isLoading } = useSelector(
        (state) => state.appearance
    );

    const viewCounters = countersData?.data?.counters;

    React.useEffect(() => {
        dispatch(getCounters());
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
                        Counters
                    </Typography>
                </AccordionSummary>

                {isLoading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: 2,
                            minHeight: '100px',
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        {viewCounters?.length > 0 ? (
                            viewCounters.map((counts, index) => (
                                <AccordionDetails
                                    key={counts._id || index}
                                    sx={{
                                        backgroundColor: '#F8F9FF',
                                        height: 'fit-content',
                                        padding: {
                                            xs: '14px 12px',
                                            sm: '18px 29px',
                                        },
                                        margin: {
                                            xs: '0 8px 12px',
                                            sm: '0 20px 20px 19px',
                                        },
                                        boxSizing: 'border-box',
                                        width: 'auto',
                                        overflow: 'hidden',
                                    }}
                                >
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
                                            alignItems: 'flex-start',
                                            gap: { xs: 1.5, sm: '10px' },
                                            boxSizing: 'border-box',
                                        }}
                                    >
                                        {/* Name */}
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
                                                Name
                                            </Typography>

                                            <TextField
                                                placeholder="Enter"
                                                type="text"
                                                value={counts.name || ''}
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

                                        {/* Counts */}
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
                                                Counts
                                            </Typography>

                                            <TextField
                                                placeholder="Enter"
                                                type="text"
                                                value={counts.counts ?? ''}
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
                                    </Box>
                                </AccordionDetails>
                            ))
                        ) : (
                            <Box
                                sx={{
                                    padding: { xs: '14px 12px', sm: '18px 29px' },
                                    color: '#777980',
                                    fontSize: '14px',
                                    fontFamily: 'Public Sans',
                                }}
                            >
                                Counters not found
                            </Box>
                        )}
                    </>
                )}
            </CustomAccordion>
        </Box>
    );
}
