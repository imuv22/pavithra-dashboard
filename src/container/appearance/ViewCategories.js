
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from "@mui/material/styles";
import { Box, CircularProgress } from '@mui/material';
import appearancStyle from './appearance.module.css';
import { useDispatch, useSelector } from 'react-redux';
import { getAppearanceCategories } from '../../redux/appearanceSlice';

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

export default function ViewCategories() {
    const dispatch = useDispatch();

    const { appearanceCategoriesData, isLoading } = useSelector(
        (state) => state.appearance
    );

    const viewCategories = appearanceCategoriesData?.data?.categories;

    React.useEffect(() => {
        dispatch(getAppearanceCategories());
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
                        Categories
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
                            }}
                        >
                            Categories
                        </Typography>
                    </Box>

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
                            {viewCategories?.length > 0 ? (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'flex-start',
                                        alignItems: 'center',
                                        gap: { xs: 1, sm: 1.25 },
                                        width: '100%',
                                        flexWrap: 'wrap',
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    {viewCategories.map((item, index) => (
                                        <Box
                                            className={appearancStyle.categoriesStyle}
                                            key={index}
                                            sx={{
                                                maxWidth: '100%',
                                                minWidth: 0,
                                                boxSizing: 'border-box',
                                                overflowWrap: 'anywhere',
                                            }}
                                        >
                                            <Box
                                                className={appearancStyle.textStyle}
                                                sx={{
                                                    overflowWrap: 'anywhere',
                                                    wordBreak: 'break-word',
                                                }}
                                            >
                                                {item.name}
                                            </Box>
                                        </Box>
                                    ))}
                                </Box>
                            ) : (
                                <Typography
                                    sx={{
                                        fontSize: '14px',
                                        fontFamily: 'Public Sans',
                                        color: '#777980',
                                        py: 1,
                                    }}
                                >
                                    Categories not found
                                </Typography>
                            )}
                        </>
                    )}
                </AccordionDetails>
            </CustomAccordion>
        </Box>
    );
}
