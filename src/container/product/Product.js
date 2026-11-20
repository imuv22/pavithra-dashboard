import React, { useEffect, useState } from 'react';
import productStyle from './product.module.css';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { deleteProducts, getExportProducts, getProducts, setFilterValues } from '../../redux/productSlice';
import { Box, Button, CircularProgress, Pagination, Typography } from '@mui/material';
import PopoverComponent from '../../component/Popover';
import * as XLSX from 'xlsx';

import moment from 'moment'
import ErrorPage from '../../component/ErrorPage';
import CheckIcon from '@mui/icons-material/Check';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import { DatePickerIcon, DeleteIcon, Drop, EditIcon, ExportIcon, FilterIcon, PlusIcon, SearchIcon, ViewIcon } from '../../svg';
import DeleteModal from '../../component/DeleteModal';
import { formatDate } from '../../helper/FormatDate';
import { getCategoriesExport } from '../../redux/categoriesSlice';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { getSubCategoriesExport } from '../../redux/subCategoriesSlice';


const Product = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch()

    const { productsData, filterOptions, isLoading, isRefresh, } = useSelector(
        (state) => state.products
    );
    const { categoriesExportData } = useSelector(
        (state) => state.categories
    );
    const { subCategoiesExportData } = useSelector(
        (state) => state.subCategories
    );

    //states
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [data, setData] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedSubCategory, setSelectedSubCategory] = useState(null);
    const [order, setOrder] = useState('asc')

    // Used to close a filter popover: changing a key remounts that PopoverComponent (closed)
    const [filterKeys, setFilterKeys] = useState({ category: 0, subCategory: 0, status: 0 });
    const closeFilter = (name) =>
        setFilterKeys((prev) => ({ ...prev, [name]: prev[name] + 1 }));


    const filteredSubCategories = subCategoiesExportData?.data?.filter(
        (subCat) => subCat.category?._id === selectedCategory
    );

    const calculateShowingRange = () => {
        const start = (productsData?.currentPage - 1) * productsData.limit + 1;
        const end = Math.min(
            productsData?.currentPage * productsData.limit,
            productsData?.totalItems
        );
        return { start, end };
    };

    const { start, end } = calculateShowingRange();

    // Handler function to handle category click
    const handlePageChange = (event, page) => {
        dispatch(setFilterValues({ page }));
    };

    const handleSearch = (e) => {
        setSearch(e.target.value);
        dispatch(setFilterValues({ search: e.target.value, page: 1 }));
    };

    const handleFilterSelection = (e) => {
        setStatus(e.target.value)
        dispatch(setFilterValues({ status: e.target.value, page: 1 }));
    };

    const handleCategorySelect = (e) => {
        setSelectedCategory(e.target.value);
        dispatch(setFilterValues({ category: e.target.value, page: 1 }))
    };
    const handleSubCategorySelect = (e) => {
        setSelectedSubCategory(e.target.value);
        dispatch(setFilterValues({ subCategory: e.target.value, page: 1 }))
    };

    const handleOpenMenu = (e) => {
        setOrder((prevOrder) => (prevOrder === 'asc' ? 'desc' : 'asc'));
        dispatch(setFilterValues({ sortBy: e.target.value, order, page: 1 }))
    };
    useEffect(() => {
        const getAllCategories = async () => {
            try {
                await dispatch(getProducts(filterOptions));
            } catch (error) {
                console.log(error);
            }
        };
        getAllCategories();
    }, [dispatch, filterOptions, isRefresh]);

    useEffect(() => {
        dispatch(getCategoriesExport())
    }, [dispatch])

    useEffect(() => {
        dispatch(getSubCategoriesExport())
    }, [dispatch])

    //Delete User
    const openDeleteModal = (data) => {
        setData(data);
        setIsDeleteModalOpen(true);
    };
    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
    };

    const deletedData = (value) => {
        dispatch(deleteProducts(value));
    };

    //Export Functionality
    const exportToExcel = async () => {
        const result = await dispatch(getExportProducts()).unwrap();

        const excelData = result?.data?.map((item) => ({
            Product_Name: item?.productdetails?.productName || '_',
            SKU: item?.productdetails?.inventory?.sku || '_',
            Product_ID: item?.productdetails?._id || '_',
            Category: item?.productdetails?.category?.productCategory?.name || '-',
            Sub_Category: item?.productdetails?.category?.productSubcategory?.name || '-',
            Stock: item?.productdetails?.inventory?.totalstock || 0,
            Sale_Price: `₹ ${item?.sellingPrice?.toLocaleString("en-IN")}` || '0',
            Date: moment(item?.productdetails?.createdAt).format('MMM DD,YYYY, HH:MMA'),
            Status: item?.productdetails?.status || '-',
        }));

        // Define column headers in desired order
        const columnHeaders = [
            "Product_Name",
            "SKU",
            "Product_ID",
            "Category",
            "Sub_Category",
            "Stock",
            "Sale_Price",
            "Date",
            "Status"
        ];

        // Create worksheet with specified column order
        const worksheet = XLSX.utils.json_to_sheet(excelData, { header: columnHeaders });

        // Calculate maximum width for each column
        const columnWidths = columnHeaders.map(header => ({
            wch: Math.max(
                header.length, // Header width
                ...excelData.map(row =>
                    String(row[header] || '').length // Data content width
                )
            )
        }));

        // Apply column widths to worksheet
        worksheet['!cols'] = columnWidths.map(width => ({
            wch: width.wch + 2 // Add padding (+2 characters)
        }));

        // Create workbook and export
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
        XLSX.writeFile(workbook, 'products.xlsx');
    };

    const handleStartDateChange = (newValue) => {
        const formatted = newValue ? dayjs(newValue).format('YYYY-MM-DD') : null;
        dispatch(setFilterValues({ startDate: formatted, page: 1 }));
    };

    const handleEndDateChange = (newValue) => {
        const formatted = newValue ? dayjs(newValue).format('YYYY-MM-DD') : null;
        dispatch(setFilterValues({ endDate: formatted, page: 1 }));
    };

    const handleClearDates = () => {
        dispatch(setFilterValues({ startDate: null, endDate: null, page: 1 }));
    };

    const dateContent = (
        <div style={{ width: "300px", padding: '10px' }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                    label="Start Date"
                    value={filterOptions.startDate ? dayjs(filterOptions.startDate) : null}
                    onChange={handleStartDateChange}
                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                />
                <Box sx={{ marginTop: 2 }}>
                    <DatePicker
                        label="End Date"
                        value={filterOptions.endDate ? dayjs(filterOptions.endDate) : null}
                        onChange={handleEndDateChange}
                        slotProps={{ textField: { size: 'small', fullWidth: true } }}
                    />
                </Box>
            </LocalizationProvider>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, padding: '10px' }}>
                <Button variant="outlined" size="small" onClick={handleClearDates}>
                    Clear
                </Button>
            </Box>
        </div>
    );

    const categoryContent = (
        <div style={{ height: "100%", width: '100%' }}>
            <Box
                onClick={() => {
                    handleCategorySelect({ target: { value: "" } });
                    closeFilter('category');
                }}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    padding: "8px 0px",
                    backgroundColor: selectedCategory === "" ? "#F7F7F7" : "#FFFFFF",
                    cursor: "pointer",
                    borderBottom: '1px solid #E0E2E7',
                    borderBottomWidth: '100%',
                }}
            >
                <Typography variant="body1" sx={{ fontWeight: 400, display: "flex", alignItems: "center", fontSize: 12, color: '#822D32', marginLeft: 12, marginRight: 1, fontFamily: 'Poppins' }}> Clear All</Typography>
            </Box>
            {categoriesExportData?.data?.length > 0 ? (
                < >
                    {categoriesExportData?.data?.map((cat) => (
                        <Box
                            key={cat._id}
                            onClick={() => {
                                handleCategorySelect({ target: { value: cat?._id } });
                                closeFilter('category');
                            }}
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "flex-start",
                                backgroundColor: selectedCategory === cat._id ? "#F7F7F7" : "#FFFFFF",
                                cursor: "pointer",
                                padding: "8px 0px",
                                borderBottom: '1px solid #E0E2E7',
                                borderBottomWidth: '100%',
                            }}
                        >
                            <Typography
                                variant="body1"
                                sx={{
                                    fontWeight: 400,
                                    display: "flex",
                                    alignItems: "center",
                                    gap: '10px',
                                    fontSize: '12px',
                                    lineHeight: '24px',
                                    color: '#2F2F2F',
                                    fontFamily: 'Poppins',
                                    marginLeft: 5,
                                    marginRight: 10
                                }}>
                                {selectedCategory === cat._id && <CheckIcon fontSize="small" sx={{ marginLeft: "4px" }} />}{cat?.name}
                            </Typography>
                        </Box>
                    ))}
                </>
            ) : (
                <Box>
                    <Typography>No Categories</Typography>
                </Box>
            )}
        </div>
    );

    const subCategoryContent = (
        <div style={{ height: "100%", width: '100%' }}>
            <Box
                onClick={() => {
                    handleSubCategorySelect({ target: { value: "" } });
                    closeFilter('subCategory');
                }}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    padding: "8px 0px",
                    backgroundColor: selectedSubCategory === "" ? "#F7F7F7" : "#FFFFFF",
                    cursor: "pointer",
                    borderBottom: '1px solid #E0E2E7',
                    borderBottomWidth: '100%',
                }}
            >
                <Typography variant="body1" sx={{ fontWeight: 400, fontSize: 12, color: '#822D32', fontFamily: 'Poppins', marginLeft: 12, marginRight: 1 }}>Clear All</Typography>
            </Box>
            {filteredSubCategories?.length > 0 ? (
                <>
                    {filteredSubCategories.map((cat) => (
                        <Box
                            key={cat._id}
                            onClick={() => {
                                handleSubCategorySelect({ target: { value: cat?._id } });
                                closeFilter('subCategory');
                            }}
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "flex-start",
                                backgroundColor: selectedSubCategory === cat._id ? "#F7F7F7" : "#FFFFFF",
                                cursor: "pointer",
                                padding: "8px 0px",
                                borderBottom: '1px solid #E0E2E7',
                                borderBottomWidth: '100%',
                            }}
                        >
                            <Typography
                                variant="body1"
                                sx={{
                                    fontWeight: 400,
                                    display: "flex",
                                    alignItems: "center",
                                    gap: '10px',
                                    fontSize: '12px',
                                    lineHeight: '24px',
                                    color: '#2F2F2F',
                                    fontFamily: 'Poppins',
                                    marginLeft: 5,
                                    marginRight: 10
                                }}>
                                {selectedSubCategory === cat._id && <CheckIcon fontSize="small" sx={{ marginLeft: "4px" }} />}
                                {cat?.name}
                            </Typography>
                        </Box>
                    ))}
                </>
            ) : (
                <Box>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: 400,
                            display: "flex",
                            alignItems: "center",
                            gap: '10px',
                            fontSize: '12px',
                            lineHeight: '24px',
                            color: '#2F2F2F',
                            fontFamily: 'Poppins',
                            marginLeft: 5,
                            marginRight: 10
                        }}
                    >No Subcategories
                    </Typography>
                </Box>
            )}
        </div>
    );

    const statusContent = (
        <div style={{ height: "100%", width: '100%' }}>
            <Box
                onClick={() => {
                    handleFilterSelection({ target: { value: "" } });
                    closeFilter('status');
                }}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    padding: "8px 0px",
                    backgroundColor: status === "" ? "#F7F7F7" : "#FFFFFF",
                    cursor: "pointer",
                    borderBottom: '1px solid #E0E2E7',
                    borderBottomWidth: '100%',
                }}
            >
                <Typography variant="body1" sx={{ fontWeight: 400, display: "flex", alignItems: "center", fontSize: 12, color: '#822D32', marginLeft: 12, marginRight: 1, fontFamily: 'Poppins' }}> Clear All</Typography>
            </Box>
            <Box
                onClick={() => {
                    handleFilterSelection({ target: { value: "PUBLISHED" } });
                    closeFilter('status');
                }}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    backgroundColor: status === "PUBLISHED" ? "#F7F7F7" : "#FFFFFF",
                    cursor: "pointer",
                    padding: "8px 0px",
                    borderBottom: '1px solid #E0E2E7',
                    borderBottomWidth: '100%',
                }}
            >
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: 400,
                        display: "flex",
                        alignItems: "center",
                        gap: '10px',
                        fontSize: '12px',
                        lineHeight: '24px',
                        color: '#2F2F2F',
                        fontFamily: 'Poppins',
                        marginLeft: 5,
                        marginRight: 10
                    }}>
                    {status === "PUBLISHED"
                        && <CheckIcon fontSize="small" sx={{ marginLeft: "4px" }} />}
                    Published
                </Typography>
            </Box>

            <Box
                onClick={() => {
                    handleFilterSelection({ target: { value: "OUT OF STOCK" } });
                    closeFilter('status');
                }}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    backgroundColor: status === "OUT OF STOCK" ? "#F7F7F7" : "#FFFFFF",
                    cursor: "pointer",
                    padding: "8px 0px",
                    borderBottom: '1px solid #E0E2E7',
                    borderBottomWidth: '100%',
                }}
            >
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: 400,
                        display: "flex",
                        alignItems: "center",
                        gap: '10px',
                        fontSize: '12px',
                        lineHeight: '24px',
                        fontFamily: 'Poppins',
                        color: '#2F2F2F',
                        marginLeft: 5,
                        marginRight: 10
                    }}>
                    {status === "OUT OF STOCK"
                        && <CheckIcon fontSize="small" sx={{ marginLeft: "4px" }} />}
                    Out of stock
                </Typography>
            </Box>
            <Box
                onClick={() => {
                    handleFilterSelection({ target: { value: "DRAFT" } });
                    closeFilter('status');
                }}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    backgroundColor: status === "DRAFT" ? "#F7F7F7" : "#FFFFFF",
                    cursor: "pointer",
                    padding: "8px 0px",
                    borderBottom: '1px solid #E0E2E7',
                    borderBottomWidth: '100%',
                }}
            >
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: 400,
                        display: "flex",
                        alignItems: "center",
                        gap: '10px',
                        fontSize: '12px',
                        lineHeight: '24px',
                        fontFamily: 'Poppins',
                        color: '#2F2F2F',
                        marginLeft: 5,
                        marginRight: 10
                    }}>
                    {status === "DRAFT"
                        && <CheckIcon fontSize="small" sx={{ marginLeft: "4px" }} />}
                    Draft
                </Typography>
            </Box>
        </div>
    );

    return (
        <div className={productStyle.productPage}>
            <div className={`${productStyle.container} ${productStyle.productHeader}`}>
                <div>
                    <h2 className={productStyle.categoryText}>Product</h2>
                    <CustomSeparator dashboard="Dashboard" type="Product" />
                </div>
                <div className={`${productStyle.attributeStyle} ${productStyle.productActions}`}>
                    <div className={productStyle.exportStyle}
                        style={{ alignSelf: "auto" }}
                        onClick={exportToExcel}
                    >
                        <ExportIcon /> <p style={{ marginLeft: 5 }}>Export</p>
                    </div>
                    <div className={productStyle.buttonStyle} onClick={() => navigate('/product/Product/AddProduct')}>
                        <PlusIcon />
                        <div className={productStyle.addcategoryText}>Add Product</div>
                    </div>
                </div>
            </div>

            <div className={`${productStyle.searchBoxStyle} ${productStyle.productSearchFilters}`}>
                <div className={`${productStyle.search} ${productStyle.productSearch}`}>
                    <div style={{ cursor: 'pointer', marginTop: 5 }}>
                        <SearchIcon />
                    </div>
                    <input
                        type="text"
                        value={search}
                        onChange={handleSearch}
                        placeholder="Search Product. . ."
                    />
                </div>

                <div className={`${productStyle.width} ${productStyle.productFilters}`}>
                    <div className={productStyle.dateStlye}>
                        <PopoverComponent icon={<DatePickerIcon />} label="Select Dates" content={dateContent} />
                    </div>
                    <div className={productStyle.dateStlye}>
                        <PopoverComponent
                            key={`category-${filterKeys.category}`}
                            icon={<FilterIcon />}
                            label="Category"
                            content={categoryContent}
                            value={selectedCategory}
                        />
                    </div>
                    <div className={productStyle.dateStlye}>
                        <PopoverComponent
                            key={`subCategory-${filterKeys.subCategory}`}
                            icon={<FilterIcon />}
                            label="Subcategory"
                            content={subCategoryContent}
                            value={selectedSubCategory}
                        />
                    </div>
                    <div className={productStyle.dateStlye}>
                        <PopoverComponent
                            key={`status-${filterKeys.status}`}
                            icon={<FilterIcon />}
                            label="Status"
                            content={statusContent}
                            value={status}
                        />
                    </div>
                </div>
            </div>

            <div className={`${productStyle.productStockContainer} ${productStyle.productTableContainer}`}>
                <div className={productStyle.productTableViewport}>
                    <div className={productStyle.scrollContainer}>
                        <div className={productStyle.header}>
                            <div className={productStyle.productMainStyle}> Product </div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "productName" } })}>
                                <Drop color="#858D9D" />
                            </div>
                            <div className={productStyle.skuStyle}>ID</div>
                            <div className={productStyle.catStyle}>Category</div>
                            <div className={productStyle.stockStyle}>Stock </div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "stock" } })}>
                                <Drop color="#858D9D" />
                            </div>
                            <div className={productStyle.priceStyle}>Price</div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "price" } })}>
                                <Drop color="#858D9D" />
                            </div>
                            <div className={productStyle.status}>Status</div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "status" } })}>
                                <Drop color="#858D9D" />
                            </div>
                            <div className={productStyle.addedStyle}>Added</div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "createdAt" } })}>
                                <Drop color="#858D9D" />
                            </div>
                            <div className={productStyle.action}>Action</div>
                        </div>
                        {isLoading ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: 20 }}>
                                <CircularProgress />
                            </Box>
                        ) : (
                            <>
                                {productsData?.data?.length > 0 ? (
                                    <>
                                        <div>
                                            {productsData?.data?.map((item, index) => {
                                                return (
                                                    <div className={productStyle.info} key={index}>
                                                        <div className={productStyle.productMainStyle}>

                                                            <img src={item?.productdetails?.featurerdImage} style={{ height: 30, width: 30, objectFit: 'cover', borderRadius: 5 }} alt='featurerdImage' />
                                                            <div>
                                                                <span style={{ marginLeft: 5, fontSize: 12 }}>{item?.productdetails?.productName && item?.productdetails?.productName?.length > 28 ? `${item?.productdetails?.productName?.substring(0, 28)}...` : item?.productdetails?.productName}</span>
                                                                <br />
                                                                <p style={{ marginLeft: 5 }} className={productStyle.description}>{item?.productdetails?.inventory?.sku} </p>
                                                            </div>
                                                        </div>
                                                        <div className={productStyle.dropdownStyle} />
                                                        <div className={productStyle.skuStyle} style={{ fontSize: 12 }}>
                                                            {item?.productdetails?._id}
                                                        </div>
                                                        <div className={productStyle.catStyle} style={{ color: '#667085', fontSize: 12 }}>
                                                            {item?.productdetails?.category?.productCategory?.name}
                                                            <br />
                                                            {item?.productdetails?.category?.productSubcategory ? (
                                                                <>
                                                                    ({item?.productdetails?.category?.productSubcategory?.name})
                                                                </>
                                                            ) : null}
                                                        </div>
                                                        <div className={productStyle.stockStyle} style={{ color: '#667085', fontSize: 12 }}>
                                                            {item?.productdetails?.inventory?.totalstock}
                                                        </div>
                                                        <div className={productStyle.dropdownStyle} />
                                                        <div className={productStyle.priceStyle} style={{ color: '#667085', fontSize: 12 }}>
                                                            ₹ {item?.sellingPrice?.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                        </div>
                                                        <div className={productStyle.dropdownStyle} />
                                                        <div
                                                            style={{
                                                                backgroundColor: item?.productdetails?.status === 'DRAFT' ? '#F0F1F3' : item?.productdetails?.status === 'PUBLISHED' ? "#1A98821A" : '#F439391A',
                                                                width: '13%',
                                                                borderRadius: 8,
                                                                height: 30,
                                                                alignContent: 'center',
                                                                justifyContent: 'center',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                alignSelf: 'center'
                                                            }}
                                                        >
                                                            <span
                                                                style={{
                                                                    fontFamily: 'DM Sans',
                                                                    fontSize: 12,
                                                                    fontWeight: '600',
                                                                    letterSpacing: 0.5,
                                                                    textAlign: 'center',
                                                                    color: item?.productdetails?.status === 'DRAFT' ? "#4A4C56" : item?.productdetails?.status === 'PUBLISHED' ? '#4DDB4D' : '#F92929',
                                                                    textTransform: 'capitalize'
                                                                }}
                                                            >
                                                                {item?.productdetails?.status === 'DRAFT' ? 'Draft' : item?.productdetails?.status === 'PUBLISHED' ? 'Published' : 'Outofstock'}
                                                            </span>
                                                        </div>
                                                        <div className={productStyle.dropdownStyle} />
                                                        <div className={productStyle.addedStyle} style={{ color: '#667085', fontSize: 12 }}>
                                                            {formatDate(item?.productdetails?.createdAt)}
                                                        </div>
                                                        <div className={productStyle.dropdownStyle} />
                                                        <div className={productStyle.action}>
                                                            <div onClick={() => navigate(`/product/Product/ProductViewDetails/${item?.productdetails?._id}`)}>
                                                                <ViewIcon />
                                                            </div>
                                                            <div style={{ marginLeft: 12 }} onClick={() => navigate(`/product/Product/EditProduct/${item?.productdetails?._id}`, { state: { item } })}>
                                                                <EditIcon />
                                                            </div>
                                                            <div style={{ marginLeft: 12 }} onClick={() => openDeleteModal(item?.productdetails?._id)}>
                                                                <DeleteIcon />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                        <div
                                            className={productStyle.entryView}
                                            style={{ padding: 20, }}
                                        >
                                            <div className={productStyle.showingText}>
                                                Showing {start}-{end} from {productsData?.totalItems}{" "}

                                            </div>
                                            <Pagination
                                                count={productsData?.totalPages}
                                                page={filterOptions?.page}
                                                onChange={handlePageChange}
                                                shape="rounded"
                                                siblingCount={1}
                                                boundaryCount={0}
                                                sx={{
                                                    "& .MuiPaginationItem-root": {
                                                        margin: "0 4px",
                                                        color: "#E87819",
                                                        border: "1px solid #E0E2E7",
                                                        borderRadius: "6px",
                                                        fontSize: "14px",
                                                        fontFamily: `'Public Sans', sans-serif`,
                                                    },
                                                    "& .Mui-selected": {
                                                        color: "#fff",
                                                        backgroundColor: "#E87819  !important",
                                                    },
                                                    "& .MuiPaginationItem-root:hover": {
                                                        color: "#fff",
                                                        backgroundColor: "#E87819",
                                                    },
                                                }}
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <div>
                                        <ErrorPage />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
            <DeleteModal
                heading={"Delete Product"}
                closeModal={closeDeleteModal}
                open={isDeleteModalOpen}
                data={data}
                description={'Do you want to delete this product? '}
                handleSubject={deletedData}
            />
        </div>
    )
}

export default Product;