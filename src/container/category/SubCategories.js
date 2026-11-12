import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    CircularProgress,
    Pagination,
    Typography
} from '@mui/material';

import {
    DeleteIcon,
    Drop,
    EditIcon,
    ExportIcon,
    FilterIcon,
    PlusIcon,
    SearchIcon
} from '../../svg';

import catStyle from './category.module.css';
import { changeDateFormat } from '../../helper/dateConversions';
import ErrorPage from '../../component/ErrorPage';
import DeleteModal from '../../component/DeleteModal';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import { useDispatch, useSelector } from 'react-redux';
import * as XLSX from 'xlsx';
import CheckIcon from '@mui/icons-material/Check';
import PopoverComponent from '../../component/Popover';

import {
    deleteSubCategories,
    getSubCategories,
    getSubCategoriesExport,
    setFilterValues
} from '../../redux/subCategoriesSlice';

import { formatDate } from '../../helper/FormatDate';

const Subcategories = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [datas, setData] = useState([]);
    const [order, setOrder] = useState('asc');

    const {
        subCategoriesData,
        filterOptions,
        isLoading,
        isRefresh
    } = useSelector((state) => state.subCategories);

    const calculateShowingRange = () => {
        const currentPage = subCategoriesData?.currentPage || 1;
        const limit = subCategoriesData?.limit || 10;
        const totalItems = subCategoriesData?.totalItems || 0;

        if (totalItems === 0) {
            return { start: 0, end: 0 };
        }

        const start = (currentPage - 1) * limit + 1;
        const end = Math.min(currentPage * limit, totalItems);

        return { start, end };
    };

    const { start, end } = calculateShowingRange();

    const handlePageChange = (event, page) => {
        dispatch(setFilterValues({ page }));
    };

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearch(value);
        dispatch(setFilterValues({ search: value, page: 1 }));
    };

    const handleFilterSelection = (e) => {
        const value = e.target.value;
        setStatus(value);
        dispatch(setFilterValues({ status: value, page: 1 }));
    };

    const handleOpenMenu = (e) => {
        const sortBy = e.target.value;
        const nextOrder = order === 'asc' ? 'desc' : 'asc';

        setOrder(nextOrder);

        dispatch(
            setFilterValues({
                sortBy,
                order: nextOrder,
                page: 1
            })
        );
    };

    useEffect(() => {
        const getAllCategories = async () => {
            try {
                await dispatch(getSubCategories(filterOptions));
            } catch (error) {
                console.error('Error fetching subcategories:', error);
            }
        };

        getAllCategories();
    }, [dispatch, filterOptions, isRefresh]);

    // Delete subcategory
    const openDeleteModal = (data) => {
        setData(data);
        setIsDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
    };

    const deletedData = (value) => {
        dispatch(deleteSubCategories(value));
    };

    // Export subcategories to Excel
    const exportToExcel = async () => {
        try {
            const result = await dispatch(getSubCategoriesExport()).unwrap();

            const excelData = (result?.data || []).map((item) => ({
                Category: item?.category?.name || '_',
                Subcategories: item?.name || '',
                Description: item?.description || '',
                CreatedDate: changeDateFormat(item?.createdAt) || '-',
                Status: item?.status === 'ACTIVE' ? 'Active' : 'Inactive'
            }));

            const columnHeaders = [
                'Category',
                'Subcategories',
                'Description',
                'CreatedDate',
                'Status'
            ];

            const worksheet = XLSX.utils.json_to_sheet(excelData, {
                header: columnHeaders
            });

            const columnWidths = columnHeaders.map((header) => {
                const maxDataLength = Math.max(
                    header.length,
                    ...excelData.map((row) =>
                        String(row[header] || '').length
                    )
                );

                return {
                    wch: maxDataLength + 2
                };
            });

            worksheet['!cols'] = columnWidths;

            const workbook = XLSX.utils.book_new();

            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                'Subcategories'
            );

            XLSX.writeFile(workbook, 'Subcategories.xlsx');
        } catch (error) {
            console.error('Error exporting subcategories:', error);
        }
    };

    // Status filter
    const statusContent = (
        <Box sx={{ width: '100%' }}>
            <Box
                onClick={() =>
                    handleFilterSelection({ target: { value: '' } })
                }
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    padding: '8px 0',
                    backgroundColor:
                        status === '' ? '#F7F7F7' : '#FFFFFF',
                    cursor: 'pointer',
                    borderBottom: '1px solid #E0E2E7'
                }}
            >
                <Typography
                    sx={{
                        fontWeight: 400,
                        fontSize: 12,
                        color: '#822D32',
                        marginRight: 1,
                        fontFamily: 'Poppins'
                    }}
                >
                    Clear All
                </Typography>
            </Box>

            <Box
                onClick={() =>
                    handleFilterSelection({
                        target: { value: 'ACTIVE' }
                    })
                }
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 0',
                    backgroundColor:
                        status === 'ACTIVE' ? '#F7F7F7' : '#FFFFFF',
                    cursor: 'pointer',
                    borderBottom: '1px solid #E0E2E7'
                }}
            >
                <Typography
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        fontSize: 12,
                        lineHeight: '24px',
                        color: '#2F2F2F',
                        fontFamily: 'Poppins',
                        marginLeft: 1
                    }}
                >
                    {status === 'ACTIVE' && (
                        <CheckIcon fontSize="small" />
                    )}
                    Active
                </Typography>
            </Box>

            <Box
                onClick={() =>
                    handleFilterSelection({
                        target: { value: 'INACTIVE' }
                    })
                }
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 0',
                    backgroundColor:
                        status === 'INACTIVE' ? '#F7F7F7' : '#FFFFFF',
                    cursor: 'pointer',
                    borderBottom: '1px solid #E0E2E7'
                }}
            >
                <Typography
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        fontSize: 12,
                        lineHeight: '24px',
                        color: '#2F2F2F',
                        fontFamily: 'Poppins',
                        marginLeft: 1
                    }}
                >
                    {status === 'INACTIVE' && (
                        <CheckIcon fontSize="small" />
                    )}
                    Inactive
                </Typography>
            </Box>
        </Box>
    );

    const handleEdit = (item) => {
        navigate(
            `/categories/Subcategories/EditSubcategory/${item?._id}`,
            { state: { item } }
        );
    };

    const handleDelete = (item) => {
        openDeleteModal(item?._id);
    };

    // Status badge used in the desktop table
    const renderStatus = (item) => (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: 85,
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor:
                    item?.status === 'ACTIVE'
                        ? '#4DDB4D1A'
                        : '#F29C9C5E'
            }}
        >
            <Typography
                sx={{
                    fontFamily: 'DM Sans',
                    fontSize: 13,
                    fontWeight: 600,
                    color:
                        item?.status === 'ACTIVE'
                            ? '#4DDB4D'
                            : '#F92929'
                }}
            >
                {item?.status === 'ACTIVE' ? 'Active' : 'Inactive'}
            </Typography>
        </Box>
    );

    return (
        <Box
            sx={{
                padding: { xs: '15px', sm: '20px', md: '20px' },
                marginTop: { xs: '65px', md: '60px' },
                width: '100%',
                boxSizing: 'border-box',
                minWidth: 0
            }}
        >
            {/* Page heading and actions */}
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: 2,
                    width: '100%'
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <h2 className={catStyle.categoryText}>
                        Sub-categories
                    </h2>

                    <CustomSeparator
                        dashboard="Dashboard"
                        type="Sub categories"
                    />
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        flexWrap: 'wrap',
                        width: { xs: '100%', sm: 'auto' }
                    }}
                >
                    <Box
                        className={catStyle.exportFileStyle}
                        onClick={exportToExcel}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') exportToExcel();
                        }}
                        sx={{
                            cursor: 'pointer',
                            flex: { xs: 1, sm: 'initial' },
                            justifyContent: 'center'
                        }}
                    >
                        <ExportIcon />
                        <span>Export</span>
                    </Box>

                    <Box
                        className={catStyle.addStyle}
                        onClick={() =>
                            navigate(
                                '/categories/Subcategories/AddSubcategory'
                            )
                        }
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                navigate(
                                    '/categories/Subcategories/AddSubcategory'
                                );
                            }
                        }}
                        sx={{
                            cursor: 'pointer',
                            flex: { xs: 1, sm: 'initial' },
                            justifyContent: 'center'
                        }}
                    >
                        <PlusIcon />
                        <span>Add Subcategory</span>
                    </Box>
                </Box>
            </Box>

            {/* Search and filter */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    marginTop: 2.5,
                    width: '100%',
                    flexDirection: { xs: 'column', sm: 'row' }
                }}
            >
                <Box
                    sx={{
                        width: { xs: '100%', sm: '50%', md: '45%' },
                        minWidth: 0
                    }}
                >
                    <Box
                        className={catStyle.search}
                        sx={{
                            width: '100%',
                            boxSizing: 'border-box'
                        }}
                    >
                        <Box sx={{ cursor: 'pointer', marginTop: '5px' }}>
                            <SearchIcon />
                        </Box>

                        <input
                            type="text"
                            value={search}
                            onChange={handleSearch}
                            placeholder="Search..."
                            aria-label="Search subcategories"
                        />
                    </Box>
                </Box>

                <Box
                    className={catStyle.filter}
                    sx={{
                        alignSelf: { xs: 'flex-start', sm: 'center' }
                    }}
                >
                    <PopoverComponent
                        icon={<FilterIcon />}
                        label="Status"
                        content={statusContent}
                        value={status}
                    />
                </Box>
            </Box>

            {/* Subcategory list */}
            <Box
                className={`${catStyle.productStockContainer} ${catStyle.listContainer}`}
                sx={{
                    marginTop: 2.5,
                    width: '100%',
                    minWidth: 0
                }}
            >
                {isLoading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: 8
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : subCategoriesData?.data?.length > 0 ? (
                    <>
                        {/* ===== Desktop / tablet table ===== */}
                        <div className={catStyle.desktopOnly}>
                            {/* Desktop table header */}
                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'minmax(220px, 2fr) minmax(120px, 1fr) 110px 130px 100px',
                                    alignItems: 'center',
                                    gap: 1,
                                    padding: '18px 20px',
                                    borderBottom: '1px solid #E0E2E7',
                                    backgroundColor: '#FAFAFA',
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: '#667085'
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    Subcategory
                                    <Box
                                        onClick={() =>
                                            handleOpenMenu({
                                                target: { value: 'name' }
                                            })
                                        }
                                        sx={{ cursor: 'pointer', display: 'flex' }}
                                    >
                                        <Drop color="#858D9D" />
                                    </Box>
                                </Box>

                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    Category
                                    <Box
                                        onClick={() =>
                                            handleOpenMenu({
                                                target: { value: 'parentId' }
                                            })
                                        }
                                        sx={{ cursor: 'pointer', display: 'flex' }}
                                    >
                                        <Drop color="#858D9D" />
                                    </Box>
                                </Box>

                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    Status
                                    <Box
                                        onClick={() =>
                                            handleOpenMenu({
                                                target: { value: 'status' }
                                            })
                                        }
                                        sx={{ cursor: 'pointer', display: 'flex' }}
                                    >
                                        <Drop color="#858D9D" />
                                    </Box>
                                </Box>

                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    Added
                                    <Box
                                        onClick={() =>
                                            handleOpenMenu({
                                                target: { value: 'createdAt' }
                                            })
                                        }
                                        sx={{ cursor: 'pointer', display: 'flex' }}
                                    >
                                        <Drop color="#858D9D" />
                                    </Box>
                                </Box>

                                <Box>Actions</Box>
                            </Box>

                            {/* Desktop rows */}
                            {subCategoriesData.data.map((item) => (
                                <Box
                                    key={item?._id}
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns:
                                            'minmax(220px, 2fr) minmax(120px, 1fr) 110px 130px 100px',
                                        alignItems: 'center',
                                        gap: 1,
                                        padding: '14px 20px',
                                        borderBottom: '1px solid #E0E2E7',
                                        '&:hover': {
                                            backgroundColor: '#FAFAFA'
                                        }
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            minWidth: 0,
                                            gap: 1
                                        }}
                                    >
                                        <Box
                                            component="img"
                                            src={
                                                item?.thumbnailPhoto ||
                                                '/jweleryImage.png'
                                            }
                                            alt={item?.name || 'Subcategory'}
                                            sx={{
                                                width: 50,
                                                height: 50,
                                                objectFit: 'cover',
                                                borderRadius: 1,
                                                flexShrink: 0
                                            }}
                                        />

                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography
                                                sx={{
                                                    fontSize: 14,
                                                    color: '#1D1F2C',
                                                    fontWeight: 500,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                                {item?.name}
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    fontSize: 12,
                                                    color: '#667085',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                                {item?.description}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Typography
                                        sx={{
                                            color: '#667085',
                                            fontSize: 13,
                                            overflowWrap: 'anywhere'
                                        }}
                                    >
                                        {item?.category?.name || '-'}
                                    </Typography>

                                    <Box>{renderStatus(item)}</Box>

                                    <Typography
                                        sx={{
                                            color: '#667085',
                                            fontSize: 13
                                        }}
                                    >
                                        {formatDate(item?.createdAt)}
                                    </Typography>

                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1.5
                                        }}
                                    >
                                        <Box
                                            onClick={() => handleEdit(item)}
                                            sx={{
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center'
                                            }}
                                            role="button"
                                            title="Edit subcategory"
                                        >
                                            <EditIcon />
                                        </Box>

                                        <Box
                                            onClick={() => handleDelete(item)}
                                            sx={{
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center'
                                            }}
                                            role="button"
                                            title="Delete subcategory"
                                        >
                                            <DeleteIcon />
                                        </Box>
                                    </Box>
                                </Box>
                            ))}
                        </div>

                        {/* ===== Mobile cards ===== */}
                        <div className={catStyle.mobileOnly}>
                            {subCategoriesData.data.map((item) => (
                                <div className={catStyle.card} key={item?._id}>
                                    <img
                                        className={catStyle.cardImg}
                                        src={item?.thumbnailPhoto || '/jweleryImage.png'}
                                        alt={item?.name || 'Subcategory'}
                                    />

                                    <div className={catStyle.cardBody}>
                                        <div className={catStyle.cardTitle}>{item?.name}</div>
                                        <div className={catStyle.cardMeta}>
                                            Category: <strong>{item?.category?.name || '-'}</strong>
                                        </div>
                                        <div className={catStyle.cardMetaLight}>
                                            Added: {formatDate(item?.createdAt)}
                                        </div>
                                    </div>

                                    <div className={catStyle.cardRight}>
                                        <span
                                            className={`${catStyle.statusPill} ${item?.status === 'ACTIVE' ? catStyle.statusActive : catStyle.statusInactive}`}
                                        >
                                            {item?.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                                        </span>

                                        <div className={catStyle.cardActions}>
                                            <div
                                                className={catStyle.iconBtn}
                                                onClick={() => handleEdit(item)}
                                                role="button"
                                                title="Edit subcategory"
                                            >
                                                <EditIcon />
                                            </div>
                                            <div
                                                className={`${catStyle.iconBtn} ${catStyle.iconBtnDanger}`}
                                                onClick={() => handleDelete(item)}
                                                role="button"
                                                title="Delete subcategory"
                                            >
                                                <DeleteIcon />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexDirection: {
                                    xs: 'row',
                                    sm: 'row'
                                },
                                flexWrap: 'wrap',
                                gap: 2,
                                padding: 2
                            }}
                        >
                            <Typography
                                className={catStyle.showingText}
                                sx={{
                                    fontSize: 13,
                                    color: '#667085'
                                }}
                            >
                                Showing {start}-{end} from{' '}
                                {subCategoriesData?.totalItems || 0}
                            </Typography>

                            <Pagination
                                count={subCategoriesData?.totalPages || 1}
                                page={filterOptions?.page || 1}
                                onChange={handlePageChange}
                                shape="rounded"
                                siblingCount={1}
                                boundaryCount={0}
                                size="small"
                                sx={{
                                    '& .MuiPaginationItem-root': {
                                        margin: '0 3px',
                                        border: '1px solid #E0E2E7',
                                        borderRadius: '6px',
                                        fontSize: 14,
                                        fontFamily: "'Public Sans', sans-serif"
                                    },
                                    '& .Mui-selected': {
                                        color: '#fff',
                                        backgroundColor: '#E87819 !important'
                                    },
                                    '& .MuiPaginationItem-root:hover': {
                                        color: '#fff',
                                        backgroundColor: '#E87819'
                                    }
                                }}
                            />
                        </Box>
                    </>
                ) : (
                    <Box sx={{ padding: 2 }}>
                        <ErrorPage />
                    </Box>
                )}
            </Box>

            <DeleteModal
                closeModal={closeDeleteModal}
                open={isDeleteModalOpen}
                data={datas}
                heading="Delete Subcategory"
                handleSubject={deletedData}
                description="Are you sure you want to delete this subcategory?"
            />
        </Box>
    );
};

export default Subcategories;