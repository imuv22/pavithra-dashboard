
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    DeleteIcon,
    Drop,
    EditIcon,
    FilterIcon,
    PlusIcon,
    SearchIcon,
} from "../../svg";
import catStyle from "../category/category.module.css";
import ErrorPage from "../../component/ErrorPage";
import DeleteModal from "../../component/DeleteModal";
import CustomSeparator from "../../component/CustomizedBreadcrumb";
import couponStyle from "./coupon.module.css";
import {
    Box,
    CircularProgress,
    Pagination,
    Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import {
    deleteCoupon,
    getAllCoupons,
    setFilterValues,
} from "../../redux/couponSlice";
import CheckIcon from "@mui/icons-material/Check";
import PopoverComponent from "../../component/Popover";
import { formatDate } from "../../helper/FormatDate";

const Coupons = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [datas, setData] = useState([]);
    const [order, setOrder] = useState("asc");

    const {
        couponsData,
        filterOptions,
        isLoading,
        isRefresh,
    } = useSelector((state) => state.coupons);

    const calculateShowingRange = () => {
        const currentPage = couponsData?.currentPage || 1;
        const limit = couponsData?.limit || 0;
        const totalItems = couponsData?.totalItems || 0;

        if (!totalItems || !limit) {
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
        setStatus(e.target.value);
        dispatch(setFilterValues({
            status: e.target.value,
            page: 1,
        }));
    };

    const handleOpenMenu = (e) => {
        const nextOrder = order === "asc" ? "desc" : "asc";

        setOrder(nextOrder);

        dispatch(setFilterValues({
            sortBy: e.target.value,
            order: nextOrder,
            page: 1,
        }));
    };

    useEffect(() => {
        const getCoupons = async () => {
            try {
                await dispatch(getAllCoupons(filterOptions));
            } catch (error) {
                console.log(error);
            }
        };

        getCoupons();
    }, [dispatch, filterOptions, isRefresh]);

    // Delete coupon
    const openDeleteModal = (data) => {
        setData(data);
        setIsDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
    };

    const deletedData = (value) => {
        dispatch(deleteCoupon(value));
    };

    // Status filter content
    const statusContent = (
        <Box sx={{ width: "100%" }}>
            <Box
                onClick={() =>
                    handleFilterSelection({ target: { value: "" } })
                }
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    padding: "8px 10px",
                    backgroundColor:
                        status === "" ? "#F7F7F7" : "#FFFFFF",
                    cursor: "pointer",
                    borderBottom: "1px solid #E0E2E7",
                }}
            >
                <Typography
                    sx={{
                        fontWeight: 400,
                        fontSize: 12,
                        color: "#822D32",
                        fontFamily: "Poppins",
                    }}
                >
                    Clear All
                </Typography>
            </Box>

            <Box
                onClick={() =>
                    handleFilterSelection({ target: { value: "active" } })
                }
                sx={{
                    display: "flex",
                    alignItems: "center",
                    padding: "8px 10px",
                    backgroundColor:
                        status === "active" ? "#F7F7F7" : "#FFFFFF",
                    cursor: "pointer",
                    borderBottom: "1px solid #E0E2E7",
                }}
            >
                <Typography
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        fontSize: 12,
                        color: "#2F2F2F",
                        fontFamily: "Poppins",
                    }}
                >
                    {status === "active" && (
                        <CheckIcon fontSize="small" />
                    )}
                    Active
                </Typography>
            </Box>

            <Box
                onClick={() =>
                    handleFilterSelection({ target: { value: "expired" } })
                }
                sx={{
                    display: "flex",
                    alignItems: "center",
                    padding: "8px 10px",
                    backgroundColor:
                        status === "expired" ? "#F7F7F7" : "#FFFFFF",
                    cursor: "pointer",
                    borderBottom: "1px solid #E0E2E7",
                }}
            >
                <Typography
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        fontSize: 12,
                        color: "#2F2F2F",
                        fontFamily: "Poppins",
                    }}
                >
                    {status === "expired" && (
                        <CheckIcon fontSize="small" />
                    )}
                    Expired
                </Typography>
            </Box>
        </Box>
    );

    const renderActions = (item) => (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                flexShrink: 0,
            }}
        >
            <Box
                onClick={() =>
                    navigate(
                        `/coupons/Coupons/EditCoupon/${item?._id}`,
                        { state: { item } }
                    )
                }
                sx={{ cursor: "pointer", display: "flex" }}
            >
                <EditIcon />
            </Box>

            <Box
                onClick={() => openDeleteModal(item?._id)}
                sx={{ cursor: "pointer", display: "flex" }}
            >
                <DeleteIcon />
            </Box>
        </Box>
    );

    const renderStatus = (item) => (
        <Box
            sx={{
                backgroundColor:
                    item?.status === "active"
                        ? "#4DDB4D1A"
                        : "#5A607F26",
                borderRadius: 2,
                minWidth: 75,
                height: 30,
                px: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                alignSelf: "center",
                boxSizing: "border-box",
            }}
        >
            <Typography
                sx={{
                    fontFamily: "DM Sans",
                    fontSize: 13,
                    fontWeight: 600,
                    color:
                        item?.status === "active"
                            ? "#4DDB4D"
                            : "#5A607F",
                }}
            >
                {item?.status === "active" ? "Active" : "Expired"}
            </Typography>
        </Box>
    );

    return (
        <Box
            sx={{
                padding: { xs: 1.5, sm: 2.5 },
                marginTop: { xs: 2, sm: 4, md: 7.5 },
                width: "100%",
                maxWidth: "100%",
                boxSizing: "border-box",
                overflowX: "hidden",
            }}
        >
            {/* Header */}
            <Box
                className={catStyle.container}
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", sm: "center" },
                    flexDirection: { xs: "column", sm: "row" },
                    gap: 2,
                    width: "100%",
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <h2 className={catStyle.categoryText}>
                        Coupons
                    </h2>

                    <CustomSeparator
                        dashboard="Dashboard"
                        type="Coupons"
                    />
                </Box>

                <Box
                    className={catStyle.addStyle}
                    onClick={() =>
                        navigate("/coupons/Coupons/AddCoupons")
                    }
                    sx={{
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        alignSelf: { xs: "flex-start", sm: "center" },
                    }}
                >
                    <PlusIcon />
                    <span>Add Coupon</span>
                </Box>
            </Box>

            {/* Search and Filter */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    flexDirection: { xs: "column", sm: "row" },
                    gap: 1.5,
                    width: "100%",
                    mt: 2,
                }}
            >
                <Box
                    sx={{
                        width: { xs: "100%", sm: "50%" },
                        minWidth: 0,
                    }}
                >
                    <Box
                        className={catStyle.search}
                        sx={{
                            width: "100%",
                            boxSizing: "border-box",
                            minWidth: 0,
                        }}
                    >
                        <Box sx={{ cursor: "pointer", mt: 0.5 }}>
                            <SearchIcon />
                        </Box>

                        <input
                            type="text"
                            value={search}
                            onChange={handleSearch}
                            placeholder="Search..."
                        />
                    </Box>
                </Box>

                <Box
                    className={catStyle.filter}
                    sx={{
                        alignSelf: { xs: "flex-end", sm: "center" },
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

            {/* Coupons List */}
            <Box
                className={catStyle.productStockContainer}
                sx={{
                    mt: 2,
                    width: "100%",
                    maxWidth: "100%",
                    boxSizing: "border-box",
                    overflow: "hidden",
                }}
            >
                {/* Desktop Header */}
                <Box
                    className={catStyle.header}
                    sx={{
                        display: { xs: "none", md: "flex" },
                        paddingLeft: 2.5,
                        minWidth: 0,
                    }}
                >
                    <div className={couponStyle.couponNameStyle}>
                        Coupons name
                    </div>

                    <div
                        className={catStyle.dropdownStyle}
                        onClick={() =>
                            handleOpenMenu({ target: { value: "name" } })
                        }
                    >
                        <Drop color="#858D9D" />
                    </div>

                    <div className={couponStyle.couponCodeStyle}>
                        Coupons code
                    </div>

                    <div
                        className={catStyle.dropdownStyle}
                        onClick={() =>
                            handleOpenMenu({ target: { value: "code" } })
                        }
                    >
                        <Drop color="#858D9D" />
                    </div>

                    <div className={couponStyle.usageCount}>
                        Usage count
                    </div>

                    <div
                        className={catStyle.dropdownStyle}
                        onClick={() =>
                            handleOpenMenu({ target: { value: "usageCount" } })
                        }
                    >
                        <Drop color="#858D9D" />
                    </div>

                    <div className={couponStyle.dateStyle}>
                        Date
                    </div>

                    <div
                        className={catStyle.dropdownStyle}
                        onClick={() =>
                            handleOpenMenu({ target: { value: "createdAt" } })
                        }
                    >
                        <Drop color="#858D9D" />
                    </div>

                    <div className={couponStyle.statusStyle}>
                        Status
                    </div>

                    <div
                        className={catStyle.dropdownStyle}
                        onClick={() =>
                            handleOpenMenu({ target: { value: "status" } })
                        }
                    >
                        <Drop color="#858D9D" />
                    </div>

                    <div className={couponStyle.action}>
                        Actions
                    </div>
                </Box>

                {isLoading ? (
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            py: 5,
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : couponsData?.data?.length > 0 ? (
                    <>
                        {/* Desktop List */}
                        <Box sx={{ display: { xs: "none", md: "block" } }}>
                            {couponsData.data.map((item, index) => (
                                <Box
                                    className={catStyle.info}
                                    key={item?._id || index}
                                    sx={{
                                        paddingLeft: 2.5,
                                        minWidth: 0,
                                    }}
                                >
                                    <div className={couponStyle.couponNameStyle}>
                                        <div style={{ minWidth: 0 }}>
                                            <div style={{ color: "#1D1F2C" }}>
                                                {item?.name?.length > 30
                                                    ? `${item.name.substring(0, 30)}...`
                                                    : item?.name}
                                            </div>

                                            <span
                                                style={{
                                                    color: "#667085",
                                                    fontSize: 12,
                                                    fontWeight: 400,
                                                }}
                                            >
                                                {item.description}
                                            </span>
                                        </div>
                                    </div>

                                    <div className={catStyle.dropdownStyle} />

                                    <div
                                        className={couponStyle.couponCodeStyle}
                                        style={{ color: "#667085" }}
                                    >
                                        {item?.code}
                                    </div>

                                    <div className={catStyle.dropdownStyle} />

                                    <div
                                        className={couponStyle.usageCount}
                                        style={{ color: "#667085" }}
                                    >
                                        {item?.usageLimit}
                                    </div>

                                    <div className={catStyle.dropdownStyle} />

                                    <div
                                        className={couponStyle.dateStyle}
                                        style={{ color: "#667085" }}
                                    >
                                        {formatDate(item?.startDate)}-
                                        {formatDate(item?.endDate)}
                                    </div>

                                    <div className={catStyle.dropdownStyle} />

                                    <Box sx={{ width: "10%", display: "flex" }}>
                                        {renderStatus(item)}
                                    </Box>

                                    <div className={catStyle.dropdownStyle} />

                                    <div className={couponStyle.action}>
                                        {renderActions(item)}
                                    </div>
                                </Box>
                            ))}
                        </Box>

                        {/* Mobile and Tablet Cards */}
                        <Box
                            sx={{
                                display: { xs: "flex", md: "none" },
                                flexDirection: "column",
                                gap: 1.5,
                                p: { xs: 1.5, sm: 2 },
                            }}
                        >
                            {couponsData.data.map((item, index) => (
                                <Box
                                    key={item?._id || index}
                                    sx={{
                                        border: "1px solid #E0E2E7",
                                        borderRadius: 2,
                                        p: { xs: 1.5, sm: 2 },
                                        backgroundColor: "#FFFFFF",
                                        width: "100%",
                                        boxSizing: "border-box",
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 1.5,
                                    }}
                                >
                                    {/* Name and Actions */}
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "flex-start",
                                            gap: 1,
                                        }}
                                    >
                                        <Box sx={{ minWidth: 0, flex: 1 }}>
                                            <Typography
                                                sx={{
                                                    color: "#1D1F2C",
                                                    fontSize: 14,
                                                    fontWeight: 600,
                                                    overflowWrap: "anywhere",
                                                }}
                                            >
                                                {item?.name}
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    color: "#667085",
                                                    fontSize: 12,
                                                    mt: 0.5,
                                                    overflowWrap: "anywhere",
                                                }}
                                            >
                                                {item?.description}
                                            </Typography>
                                        </Box>

                                        {renderActions(item)}
                                    </Box>

                                    <Box
                                        sx={{
                                            borderTop: "1px solid #E0E2E7",
                                            pt: 1.5,
                                            display: "grid",
                                            gridTemplateColumns: {
                                                xs: "1fr 1fr",
                                                sm: "1fr 1fr 1fr",
                                            },
                                            gap: 1.5,
                                        }}
                                    >
                                        <Box>
                                            <Typography
                                                sx={{
                                                    fontSize: 11,
                                                    color: "#858D9D",
                                                }}
                                            >
                                                Coupon Code
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    fontSize: 13,
                                                    color: "#667085",
                                                    fontWeight: 500,
                                                    overflowWrap: "anywhere",
                                                }}
                                            >
                                                {item?.code || "-"}
                                            </Typography>
                                        </Box>

                                        <Box>
                                            <Typography
                                                sx={{
                                                    fontSize: 11,
                                                    color: "#858D9D",
                                                }}
                                            >
                                                Usage Count
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    fontSize: 13,
                                                    color: "#667085",
                                                }}
                                            >
                                                {item?.usageLimit ?? "-"}
                                            </Typography>
                                        </Box>

                                        <Box>
                                            <Typography
                                                sx={{
                                                    fontSize: 11,
                                                    color: "#858D9D",
                                                }}
                                            >
                                                Start Date
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    fontSize: 13,
                                                    color: "#667085",
                                                }}
                                            >
                                                {formatDate(item?.startDate)}
                                            </Typography>
                                        </Box>

                                        <Box>
                                            <Typography
                                                sx={{
                                                    fontSize: 11,
                                                    color: "#858D9D",
                                                }}
                                            >
                                                End Date
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    fontSize: 13,
                                                    color: "#667085",
                                                }}
                                            >
                                                {formatDate(item?.endDate)}
                                            </Typography>
                                        </Box>

                                        <Box>
                                            <Typography
                                                sx={{
                                                    fontSize: 11,
                                                    color: "#858D9D",
                                                    mb: 0.5,
                                                }}
                                            >
                                                Status
                                            </Typography>

                                            {renderStatus(item)}
                                        </Box>
                                    </Box>
                                </Box>
                            ))}
                        </Box>

                        {/* Pagination */}
                        <Box
                            className={catStyle.entryView}
                            sx={{
                                padding: { xs: 1.5, sm: 2.5 },
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexDirection: {
                                    xs: "column",
                                    sm: "row",
                                },
                                gap: 2,
                                width: "100%",
                                boxSizing: "border-box",
                            }}
                        >
                            <div className={catStyle.showingText}>
                                Showing {start}-{end} from{" "}
                                {couponsData?.totalItems || 0}
                            </div>

                            <Pagination
                                count={couponsData?.totalPages || 0}
                                page={filterOptions?.page || 1}
                                onChange={handlePageChange}
                                shape="rounded"
                                siblingCount={0}
                                boundaryCount={0}
                                size="small"
                                sx={{
                                    maxWidth: "100%",
                                    "& .MuiPagination-ul": {
                                        flexWrap: "wrap",
                                        justifyContent: "center",
                                    },
                                    "& .MuiPaginationItem-root": {
                                        margin: "0 3px",
                                        border: "1px solid #E0E2E7",
                                        borderRadius: "6px",
                                        fontSize: "13px",
                                        fontFamily: "'Public Sans', sans-serif",
                                    },
                                    "& .Mui-selected": {
                                        color: "#fff",
                                        backgroundColor: "#E87819 !important",
                                    },
                                    "& .MuiPaginationItem-root:hover": {
                                        color: "#fff",
                                        backgroundColor: "#E87819",
                                    },
                                }}
                            />
                        </Box>
                    </>
                ) : (
                    <ErrorPage />
                )}
            </Box>

            {/* Delete Modal */}
            <DeleteModal
                closeModal={closeDeleteModal}
                open={isDeleteModalOpen}
                data={datas}
                heading="Delete Coupon"
                handleSubject={deletedData}
                description="Are you sure you want to delete this coupon?"
            />
        </Box>
    );
};

export default Coupons;
