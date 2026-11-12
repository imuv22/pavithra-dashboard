import React, { useEffect, useState } from 'react';
import orderStyle from './orders.module.css';
import productStyle from '../../container/product/product.module.css'
import catStyle from '../category/category.module.css'
import SwitchTab from '../../component/SwicthTab';
import { DatePickerIcon, DeleteIcon, DeliveredIcon, Drop, ExportIcon, FilterIcon, NewIcon, ProcessingIcon, SearchIcon, ShippingIcon, ViewIcon } from '../../svg';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { deleteOrders, getOrders, orderStatistics, setFilterValues, getAllOrderExport } from '../../redux/ordersSlice';
import { Box, Button, CircularProgress, Pagination, Typography } from '@mui/material';
import PopoverComponent from '../../component/Popover';
import * as XLSX from 'xlsx';
import moment from 'moment'
import ErrorPage from '../../component/ErrorPage';
import CheckIcon from '@mui/icons-material/Check';
import DeleteModal from '../../component/DeleteModal';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { getStatusMeta } from '../../helper/madeToOrderStatus';

// ---------------------------------------------------------------
// Payment helpers
// ---------------------------------------------------------------
const getPaymentLabel = (item) => {
    const method = item?.payment?.method;

    if (method === 'BANK_TRANSFER' || item?.bankTransfer?.verificationStatus) {
        return 'Bank Transfer';
    }
    if (method === 'HDFC') return 'HDFC';
    return 'Razorpay';
};

const getBankTransferStatus = (item) => {
    switch (item?.bankTransfer?.verificationStatus) {
        case 'PENDING_VERIFICATION':
            return { text: 'Pending verification', color: '#F86624' };
        case 'VERIFIED':
            return { text: 'Verified', color: '#12B76A' };
        case 'REJECTED':
            return { text: 'Rejected', color: '#F92929' };
        default:
            return null;
    }
};

const PaymentCell = ({ item }) => {
    const bankStatus = getBankTransferStatus(item);

    return (
        <div className={orderStyle.paymentStyle} style={{ color: '#667085' }}>
            <div>
                {getPaymentLabel(item)}
                {bankStatus && (
                    <>
                        <br />
                        <span
                            className={orderStyle.adPayment}
                            style={{ color: bankStatus.color, fontSize: 11 }}
                        >
                            {bankStatus.text}
                        </span>
                    </>
                )}
            </div>
        </div>
    );
};

// ---------------------------------------------------------------
// Status badge helpers
// ---------------------------------------------------------------
const READY_TO_SHIP_STATUSES = {
    NEW: { label: 'New', bg: '#4A4C561A', color: '#4A4C56' },
    PROCESSING: { label: 'Processing', bg: '#F439391A', color: '#F86624' },
    SHIPPED: { label: 'Out for delivery', bg: '#3250FF1A', color: '#3250FF' },
    DELIVERED: { label: 'Delivered', bg: '#EAF8FF', color: '#2BB2FE' },
};

// Box colours by label keyword. Used whenever the helper file does not
// give a background / text colour, so every status always gets a coloured box.
const STATUS_PALETTE = [
    { match: 'cancel', bg: '#FEE4E2', color: '#E4483D' },
    { match: 'advance', bg: '#FFF4E5', color: '#E87819' },
    { match: 'product ready', bg: '#E9FAF7', color: '#1A9882' },
    { match: 'full payment', bg: '#E7F6EC', color: '#12B76A' },
    { match: 'out for delivery', bg: '#3250FF1A', color: '#3250FF' },
    { match: 'shipped', bg: '#3250FF1A', color: '#3250FF' },
    { match: 'delivered', bg: '#EAF8FF', color: '#2BB2FE' },
    { match: 'processing', bg: '#F439391A', color: '#F86624' },
    { match: 'new', bg: '#4A4C561A', color: '#4A4C56' },
];

const DEFAULT_BADGE = { bg: '#F2F4F7', color: '#667085' };

// "FULL_PAYMENT_RECEIVED" -> "Full Payment Received"
const prettifyStatus = (text) => {
    const value = String(text || '').trim();

    if (!value) return '-';

    // Only touch raw backend values (all caps / snake case)
    if (value !== value.toUpperCase() && !value.includes('_')) {
        return value;
    }

    return value
        .toLowerCase()
        .replace(/[_-]+/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const isMadeToOrder = (item) =>
    [
        item?.orderType,
        item?.status?.orderType,
        ...(item?.productDetails || []).map(
            (p) => p?.gold?.orderType ?? p?.orderType
        ),
    ].some((type) => type === 'Made to orders');

const getListStatusBadge = (item) => {
    const name = item?.status?.name;

    if (!name) {
        return { label: '-', ...DEFAULT_BADGE };
    }

    const readyToShip = READY_TO_SHIP_STATUSES[name];

    // Ready-to-ship orders keep their existing labels
    if (readyToShip && !isMadeToOrder(item)) {
        return readyToShip;
    }

    // Made-to-order statuses (50% Advance Paid, Product Ready, ...)
    let meta = null;

    try {
        meta = getStatusMeta(name);
    } catch (error) {
        meta = null;
    }

    const label =
        readyToShip && !meta?.label
            ? readyToShip.label
            : prettifyStatus(meta?.label || name);

    // Prefer colours from the helper file, otherwise use the palette
    if (meta?.bg && meta?.color) {
        return { label, bg: meta.bg, color: meta.color };
    }

    const key = label.toLowerCase();
    const palette = STATUS_PALETTE.find((entry) => key.includes(entry.match));

    return {
        label,
        bg: palette?.bg || DEFAULT_BADGE.bg,
        color: palette?.color || DEFAULT_BADGE.color,
    };
};

export const Orders = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch();
    const location = useLocation();
    const { ordersData, filterOptions, isLoading, isRefresh, orderStatisticsData } = useSelector((state) => state.orders);

    const [value, setValue] = useState([
        { val: "All Dates", id: 0 },
        { val: "12 Months", id: 1 },
        { val: "30 Days", id: 2 },
        { val: "7 Days", id: 3 },
        { val: "24 Hour", id: 4 },
    ]);
    const [ordersValue, setOrdersValue] = useState([
        { val: "Single Product Orders", id: 0 },
        { val: "Multiple Product Orders", id: 1 },
    ]);
    const [selected, setSelected] = useState(0);
    const [selectedOrders, setSelectedOrders] = useState(0);
    const [search, setSearch] = useState('');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [datas, setData] = useState([]);
    const [status, setStatus] = useState("");
    const [order, setOrder] = useState('asc');

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const tab = params.get('tab');

        if (tab !== null) {
            setSelectedOrders(Number(tab)); // Set the selected tab from URL
        }
    }, [location.search]);

    useEffect(() => {
        dispatch(orderStatistics())
    }, [dispatch,])

    const changeID = (id) => {
        setSelected(id.id);
        dispatch(setFilterValues({ filter: id.val, page: 1 }))
    };
    const changeOrdersID = (id) => {
        setSelectedOrders(id.id);
        navigate(`/orders/Orders?tab=${id.id}`);
    };


    // ---------- Pagination (same as Customers page) ----------
    const calculateShowingRange = () => {
        const limit = ordersData?.limit || 0;
        const currentPage = ordersData?.currentPage || 1;
        const totalItems = ordersData?.totalItems || 0;
        const start = totalItems === 0 ? 0 : (currentPage - 1) * limit + 1;
        const end = Math.min(currentPage * limit, totalItems);
        return { start, end };
    };

    const { start, end } = calculateShowingRange();

    const handlePageChange = (event, page) => {
        dispatch(setFilterValues({ page }));
    };

    // Used in both Single Product and Multiple Product tables
    const paginationView = (
      <div
    className={`${catStyle.entryView} ${orderStyle.paginationWrap}`}
    style={{ padding: 20, flexWrap: 'wrap', gap: 10 }}
>
            <div className={catStyle.showingText}>
                Showing {start}-{end} from {ordersData?.totalItems}{" "}
            </div>
            <Pagination
                count={ordersData?.totalPages}
                page={filterOptions?.page}
                onChange={handlePageChange}
                shape="rounded"
                siblingCount={1} // Show one sibling page (previous and next)
                boundaryCount={0} // Do not show first and last buttons
                sx={{
                    "& .MuiPaginationItem-root": {
                        margin: "0 4px",
                        border: "1px solid #E0E2E7",
                        borderRadius: "6px",
                        fontSize: "14px",
                        fontFamily: `'Public Sans', sans-serif`,
                    },
                    "& .Mui-selected": {
                        color: "#fff",
                        backgroundColor: "#E87819  !important", // custom color for selected page
                    },
                    "& .MuiPaginationItem-root:hover": {
                        color: "#fff",
                        backgroundColor: "#E87819", // custom hover color
                    },
                }}
            />
        </div>
    );
    // ---------------------------------------------------------

    const handleSearch = (e) => {
        setSearch(e.target.value);
        dispatch(setFilterValues({ search: e.target.value, page: 1 }));
    };

    const handleFilterSelection = (e) => {
        setStatus(e.target.value)
        dispatch(setFilterValues({ status: e.target.value, page: 1 }));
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

    const handleOpenMenu = (e) => {
        setOrder((prevOrder) => (prevOrder === 'asc' ? 'desc' : 'asc'));
        dispatch(setFilterValues({ sortBy: e.target.value, order, page: 1 }))
    };


    useEffect(() => {
        if (selectedOrders === 0) {
            const getAllCategories = async () => {
                try {
                    await dispatch(getOrders({ ...filterOptions, isMutlipleOrder: false, }));
                } catch (error) {
                    console.log(error);
                }
            };
            getAllCategories();
        } else if (selectedOrders === 1) {
            const getAllCategories = async () => {
                try {
                    await dispatch(getOrders({ ...filterOptions, isMutlipleOrder: true, }));
                } catch (error) {
                    console.log(error);
                }
            };
            getAllCategories();
        }
    }, [dispatch, filterOptions, selectedOrders, isRefresh]);


    //Delete User
    const openDeleteModal = (data) => {
        setData(data);
        setIsDeleteModalOpen(true);
    };
    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
    };

    const deletedData = (value) => {
        let data = {
            status: true,
            value
        }
        dispatch(deleteOrders(data));
    };

    const dateContent = (
<div style={{ width: "min(300px, 80vw)", padding: '10px' }}>            <LocalizationProvider dateAdapter={AdapterDayjs}>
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


    const statusContent = (
        <div style={{ width: '100%' }}>
            <Box
                onClick={() => handleFilterSelection({ target: { value: "" } })}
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
                onClick={() => handleFilterSelection({ target: { value: "NEW" } })}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    backgroundColor: status === "NEW" ? "#F7F7F7" : "#FFFFFF",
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
                    {status === "NEW"
                        && <CheckIcon fontSize="small" sx={{ marginLeft: "4px" }} />}
                    New
                </Typography>

            </Box>

            <Box
                onClick={() => handleFilterSelection({ target: { value: "PROCESSING" } })}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    backgroundColor: status === "PROCESSING" ? "#F7F7F7" : "#FFFFFF",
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
                    {status === "PROCESSING"
                        && <CheckIcon fontSize="small" sx={{ marginLeft: "4px" }} />}
                    Processing
                </Typography>
            </Box>
            <Box
                onClick={() => handleFilterSelection({ target: { value: "SHIPPED" } })}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    backgroundColor: status === "SHIPPED" ? "#F7F7F7" : "#FFFFFF",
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
                    {status === "SHIPPED"
                        && <CheckIcon fontSize="small" sx={{ marginLeft: "4px" }} />}
                    Shipped
                </Typography>
            </Box>
            <Box
                onClick={() => handleFilterSelection({ target: { value: "DELIVERED" } })}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    backgroundColor: status === "DELIVERED" ? "#F7F7F7" : "#FFFFFF",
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
                    {status === "DELIVERED"
                        && <CheckIcon fontSize="small" sx={{ marginLeft: "4px" }} />}
                    Delivered
                </Typography>
            </Box>
        </div>
    );

    const transformedData = [
        {
            id: 0,
            icon: <NewIcon />,
            name: 'New',
            number: orderStatisticsData?.NEW?.totalCount || 0,
            dayCount: `+${orderStatisticsData?.NEW?.todayCount || 0} today`
        },
        {
            id: 1,
            icon: <ProcessingIcon />,
            name: 'Processing',
            number: orderStatisticsData?.PROCESSING?.totalCount || 0,
            dayCount: `+${orderStatisticsData?.PROCESSING?.todayCount || 0} today`
        },
        {
            id: 2,
            icon: <ShippingIcon />,
            name: 'Shipped',
            number: orderStatisticsData?.SHIPPED?.totalCount || 0,
            dayCount: `+${orderStatisticsData?.SHIPPED?.todayCount || 0} today`
        },
        {
            id: 3,
            icon: <DeliveredIcon />,
            name: 'Delivered',
            number: orderStatisticsData?.DELIVERED?.totalCount || 0,
            dayCount: `+${orderStatisticsData?.DELIVERED?.todayCount || 0} today`
        }
    ];

    const formatDate = (date) => {
        const dateFromMongoDB = new Date(date);
        const formattedDate = dateFromMongoDB.toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short', // This will give abbreviated month names (e.g., Dec)
            year: 'numeric',
        });
        return formattedDate;
    }

    const exportToExcel = async () => {
        const data = 'isTrashed=false'
        const result = await dispatch(getAllOrderExport(data)).unwrap()

        const excelData = result?.data?.map((item) => ({
            Order_id: item?._id || '_',
            OrderItem_Name: item?.productDetails?.map((i) => i?.productName).join(', ') || '_',
            Customer: `${item?.customer?.firstName} ${item?.customer?.lastName}` || '-',
            Email: item?.customer?.email || '-',
            Grand_Total: item?.grandTotal?.toLocaleString("en-IN") || '-',
            Payment_status: getPaymentLabel(item),
            Date: moment(item?.createdAt).format('MMM DD,YYYY, HH:MMA'),
            Order_type: item?.productDetails?.map((i) => i?.gold?.orderType).join(', ') || '-',
        }));

        // Define column headers in desired order
        const columnHeaders = [
            "Order_id",
            "OrderItem_Name",
            "Customer",
            "Email",
            "Grand_Total",
            "Payment_status",
            "Date",
            "Order_type"
        ];

        // Create worksheet with specified column order
        const worksheet = XLSX.utils.json_to_sheet(excelData, { header: columnHeaders });

        // Calculate maximum width for each column
        const columnWidths = columnHeaders.map(header => {
            // Handle special formatting for Grand_Total
            const isFormattedNumber = header === 'Grand_Total';

            // Calculate max content length
            const maxDataLength = Math.max(
                ...excelData.map(row => {
                    let content = row[header] || '';

                    // Convert formatted numbers to numeric string without formatting
                    if (isFormattedNumber && typeof content === 'string') {
                        content = content.replace(/[^\d.,]/g, '');
                    }

                    return String(content).length;
                })
            );

            // Compare with header length
            const maxWidth = Math.max(header.length, maxDataLength);

            return { wch: maxWidth + 2 }; // Add padding
        });

        // Apply column widths to worksheet
        worksheet['!cols'] = columnWidths;

        // Create workbook and export
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');
        XLSX.writeFile(workbook, 'Orders.xlsx');
    };



    return (
<div className={orderStyle.page}>
    <div className={`${productStyle.container} ${orderStyle.pageHeader}`}>
                <div>
                    <div>
                        <h2 className={productStyle.categoryText}>Orders</h2>
                    </div>
                    <CustomSeparator dashboard="Dashboard" type="Orders" />
                </div>
                <div className={orderStyle.attributeStyle}>
                    <div className={productStyle.exportStyle} onClick={exportToExcel}>
                        <ExportIcon /> <p style={{ marginLeft: 5 }}>Export</p>
                    </div>
                    <div className={orderStyle.trashButton} onClick={() => navigate('/orders/Orders/TrashOrders')}>
                        Trash
                    </div>
                </div>
            </div>

            <div className={orderStyle.cardWrap} style={{ marginTop: 20 }}>
                {transformedData?.map((item, index) => {
                    return (
                        <div className={orderStyle.cardStyle} key={index}>
                            <div className={orderStyle.iconStyle}>
                                <div>
                                    <div className={orderStyle.nameStyle}>
                                        {item?.name}
                                    </div>
                                    <div className={orderStyle.numStyle} style={{ marginTop: 10 }}>
                                        {item?.number}
                                    </div>
                                    <div className={productStyle.description} style={{ marginTop: 10 }}>
                                        {item?.dayCount}
                                    </div>
                                </div>
                                <div>
                                    {item.icon}
                                </div>
                            </div>

                        </div>
                    )
                })}
            </div>
            <div className={orderStyle.container} style={{ marginTop: 20 }}>
                <div style={{ width: '45%' }}>
                    <SwitchTab
                        value={value}
                        selected={selected}
                        onChange={(id) => changeID(id)}
                    />
                </div>
                <div style={{ width: '50%' }}>

                    <div className={productStyle.filterBoxStyle}>
                        {selectedOrders === 0 && (
                            <div className={productStyle.search} style={{ width: '70%' }}>
                                <div style={{ cursor: 'pointer', marginTop: 5 }}>
                                    <SearchIcon />
                                </div>
                                <input
                                    type="text"
                                    value={search}
                                    onChange={handleSearch}
                                    placeholder="Search Orders. . ."
                                />
                            </div>
                        )}
                        <div className={productStyle.dateStlye} >
                            <PopoverComponent icon={<DatePickerIcon />} label="Select Dates" content={dateContent} />
                        </div>
                        {selectedOrders === 0 && (
                            <div className={productStyle.filter} >
                                <PopoverComponent icon={<FilterIcon />} label="Status" content={statusContent} />
                            </div>
                        )}
                    </div>

                </div>
            </div>
            <div className={orderStyle.tabViewSwitchTab}>
                <SwitchTab
                    value={value}
                    selected={selected}
                    onChange={(id) => changeID(id)}
                />
                {selectedOrders === 0 && (
                    <div className={productStyle.filter} >
                        <PopoverComponent icon={<FilterIcon />} label="Status" content={statusContent} />
                    </div>
                )}
                <div className={productStyle.dateStlye} >
                    <PopoverComponent icon={<DatePickerIcon />} label="Select Dates" content={dateContent} />
                </div>
            </div>
            {selectedOrders === 0 && (
                <div className={orderStyle.filterBoxStyle}>
                    <div className={productStyle.search} >
                        <div style={{ cursor: 'pointer', marginTop: 5 }}>
                            <SearchIcon />
                        </div>
                        <input
                            type="text"
                            value={search}
                            onChange={handleSearch}
                            placeholder="Search Orders. . ."
                        />
                    </div>
                </div>
            )}
           <div className={orderStyle.switchScroll}>
    <SwitchTab
        value={ordersValue}
                    selected={selectedOrders}
                    onChange={(id) => changeOrdersID(id)}
                />
            </div>
            {selectedOrders === 0 ? (
<div className={`${productStyle.productStockContainer} ${orderStyle.tableWrap}`} style={{ marginTop: 10 }}>
                        <div className={productStyle.scrollContainer} >
                        <div className={productStyle.header}>
                            <div className={orderStyle.orderMainStyle}> Order Id </div>

                            <div className={orderStyle.productMainStyle} > Product </div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "productName" } })}> <Drop color="#858D9D" /> </div>
                            <div className={orderStyle.dateStyle}>Date</div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "customerName" } })}> <Drop color="#858D9D" /> </div>
                            <div className={orderStyle.customerStyle}>Customer</div>
                            <div className={orderStyle.totalStyle}>Total </div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "price" } })}> <Drop color="#858D9D" /> </div>
                            <div className={orderStyle.paymentStyle}>Payment</div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "payment" } })}> <Drop color="#858D9D" /> </div>
                            <div className={orderStyle.status}>Status</div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "status" } })}> <Drop color="#858D9D" /> </div>
                            <div className={orderStyle.action}>Action</div>
                        </div>
                        {isLoading ? (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: 20 }}>
                                <CircularProgress />
                            </div>
                        ) : (
                            <>
                                {ordersData?.data?.length > 0 ? (
                                    <>
                                        <div>
                                            {ordersData?.data?.map((item, index) => {
                                                const badge = getListStatusBadge(item);

                                                return (
                                                    <div className={productStyle.info} key={index}>
                                                        <div className={orderStyle.orderMainStyle} style={{ color: '#1D1F2C' }}> {item?._id} </div>
                                                        <div className={orderStyle.productNameStyle} style={{ width: '36%' }}>
                                                            <div>
                                                                <span >{item?.productDetails[0]?.productName && item?.productDetails[0]?.productName?.length > 20 ? `${item?.productDetails[0]?.productName?.substring(0, 20)}...` : item?.productDetails[0]?.productName}</span>

                                                            </div>
                                                        </div>
                                                        <div className={orderStyle.dateStyle} style={{ color: '#667085' }}>
                                                            {formatDate(item?.createdAt)}
                                                        </div>
                                                        <div className={productStyle.dropdownStyle} />
                                                        <div className={orderStyle.customerStyle} style={{ color: '#1D1F2C' }} >
                                                            {item?.customer?.firstName}{" "}{item?.customer?.lastName}
                                                            <br />
                                                            <span className={productStyle.description} style={{ color: '#667085', textTransform: 'none' }}>{item?.customer?.email && item?.customer?.email?.length > 15 ? `${item?.customer?.email.substring(0, 15)}...` : item?.customer?.email}</span>
                                                        </div>
                                                        <div className={orderStyle.totalStyle} >
                                                            <div>
                                                                ₹{item?.grandTotal?.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                            </div>
                                                        </div>
                                                        <div className={productStyle.dropdownStyle} />

                                                        {/* PAYMENT: Razorpay / HDFC / Bank Transfer */}
                                                        <PaymentCell item={item} />

                                                        <div className={productStyle.dropdownStyle} />

                                                        {/* STATUS: ready-to-ship and made-to-order statuses */}
                                                        <div
                                                            style={{
                                                                backgroundColor: badge.bg,
                                                                width: '16%',
                                                                flexShrink: 0,
                                                                borderRadius: 10,
                                                                minHeight: 30,
                                                                alignContent: 'center',
                                                                justifyContent: 'center',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                alignSelf: 'center',
                                                                paddingLeft: 7,
                                                                paddingRight: 7,
                                                                boxSizing: 'border-box',
                                                            }}
                                                        >
                                                            <span
                                                                style={{
                                                                    fontFamily: 'DM Sans',
                                                                    fontSize: 11,
                                                                    fontWeight: '400',
                                                                    lineHeight: '15px',
                                                                    letterSpacing: 0.1,
                                                                    textAlign: 'center',
                                                                    color: badge.color,
                                                                }}
                                                            >
                                                                {badge.label}
                                                            </span>
                                                        </div>

                                                        <div className={productStyle.dropdownStyle} />
                                                        <div className={orderStyle.action}>
                                                            <div
                                                                onClick={() => navigate(`/orders/Orders/OrderDetails/${item._id}`)}
                                                            >
                                                                <ViewIcon />
                                                            </div>
                                                            <div style={{ marginLeft: 12 }} onClick={() => openDeleteModal(item?._id)}>
                                                                <DeleteIcon />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })}

                                            {paginationView}
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <ErrorPage />
                                    </>
                                )}
                            </>
                        )}
                    </div>
                </div >
            ) : selectedOrders === 1 ? (
               <div className={`${productStyle.productStockContainer} ${orderStyle.tableWrap}`} style={{ marginTop: 10 }}>
                    <div className={productStyle.scrollContainer} >
                        <div className={productStyle.header}>
                            <div className={orderStyle.orderMainStyle}> Order Id </div>

                            <div className={orderStyle.productMainStyle} > Product </div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "productName" } })}> <Drop color="#858D9D" /> </div>
                            <div className={orderStyle.dateStyle}>Date</div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "customerName" } })}> <Drop color="#858D9D" /> </div>
                            <div className={orderStyle.customerStyle}>Customer</div>
                            <div className={orderStyle.totalStyle}>Total </div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "price" } })}> <Drop color="#858D9D" /> </div>
                            <div className={orderStyle.paymentStyle}>Payment</div>
                            <div className={productStyle.dropdownStyle} onClick={(e) => handleOpenMenu({ target: { value: "payment" } })}> <Drop color="#858D9D" /> </div>
                            <div className={orderStyle.action}>Action</div>
                        </div>
                        {isLoading ? (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: 20 }}>
                                <CircularProgress />
                            </div>
                        ) : (
                            <>
                                {ordersData?.data?.length > 0 ? (
                                    <>
                                        <div>
                                            {ordersData?.data?.map((item, index) => {
                                                return (
                                                    <div className={productStyle.info} key={index}>
                                                        <div className={orderStyle.orderMainStyle} style={{ color: '#1D1F2C' }}> {item?._id} </div>
                                                        <div className={orderStyle.productNameStyle} style={{ width: '36%' }}>
                                                            <div>
                                                                <span style={{ color: '#1D1F2C' }}>Multiple Items</span>
                                                                <br />
                                                                {item?.productDetails?.length > 0 ? (
                                                                    <p
                                                                        className={productStyle.description}
                                                                    >
                                                                        {item?.productDetails?.length}{" "}
                                                                        Products
                                                                    </p>
                                                                ) : (<p
                                                                    className={productStyle.description}>0 Other Products</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className={orderStyle.dateStyle} style={{ color: '#667085' }}>
                                                            {formatDate(item?.createdAt)}
                                                        </div>
                                                        <div className={productStyle.dropdownStyle} />
                                                        <div className={orderStyle.customerStyle} style={{ color: '#1D1F2C' }} >
                                                            {item?.customer?.firstName}{" "}{item?.customer?.lastName}
                                                            <br />
                                                            <span className={productStyle.description} style={{ color: '#667085', textTransform: 'none' }}>{item?.customer?.email && item?.customer?.email?.length > 15 ? `${item?.customer?.email.substring(0, 15)}...` : item?.customer?.email}</span>
                                                        </div>
                                                        <div className={orderStyle.totalStyle} >
                                                            <div>
                                                                ₹{item?.grandTotal?.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                            </div>
                                                        </div>
                                                        <div className={productStyle.dropdownStyle} />

                                                        {/* PAYMENT: Razorpay / HDFC / Bank Transfer */}
                                                        <PaymentCell item={item} />

                                                        <div className={productStyle.dropdownStyle} />
                                                        <div className={orderStyle.action}>
                                                            <div
                                                                onClick={() => navigate(`/orders/Orders/MultiProductOrderDetails/${item._id}`)}
                                                            >
                                                                <ViewIcon />
                                                            </div>
                                                            <div style={{ marginLeft: 12 }} onClick={() => openDeleteModal(item?._id)}>
                                                                <DeleteIcon />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })}

                                            {paginationView}
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <ErrorPage />
                                    </>
                                )}
                            </>
                        )}
                    </div>
                </div >
            ) : null}
            <DeleteModal
                heading={"Delete Order"}
                closeModal={closeDeleteModal}
                open={isDeleteModalOpen}
                data={datas}
                description={'Do you want to delete this order? '}
                handleSubject={deletedData}
            />
        </div >
    )
}