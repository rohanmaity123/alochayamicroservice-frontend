import React, { useState, useEffect, useReducer, useRef } from "react";
import useAuth from "../../../hooks/useAuth";
import { Helmet } from "react-helmet";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useGlobalStore from "../../../hooks/useGlobalStore";

// import { AllUserSearchAccountList, ChangeStatusAccount, ChangeStatusForMacSettingsApi, DeleteAnyAccount } from '../../../actions/authAction';
import Typography from "@mui/material/Typography";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot, { toast } from "react-hot-toast";
import { confirmAlert } from "react-confirm-alert"; // Import
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import Reducer from "../../../services/Reducer";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { Box, Button } from "@mui/material";
import { FiArrowRight } from "react-icons/fi";
import { GrClose } from "react-icons/gr";
import { FaRegCheckCircle } from "react-icons/fa";
import {
  AddPayment,
  AssignBatch,
  DeleteAdmissionFormHandler,
  DeleteCollegeHandler,
  DeleteCourseHandler,
  DeleteSemesterHandler,
  DeleteStreamHandler,
  EditPayment,
  ExportAdmissions,
  GetAdmissionList,
  GetBatchList,
  GetCollegeList,
  GetCourseList,
  GetSemesterList,
  GetStreamList,
  GetTransactionList,
} from "../../../actions/mainAction";
import Loader from "../../../utils/Loader";
import { GetStafList } from "../../../actions/authAction";
import { useSelector } from "react-redux";
import { handelError } from "../../../helpers/common";
import { paymentFormValidate } from "../../../validation/admitionFormValidate";
import { ZodError } from "zod";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import BeenhereOutlinedIcon from "@mui/icons-material/BeenhereOutlined";
import ReportGmailerrorredOutlinedIcon from "@mui/icons-material/ReportGmailerrorredOutlined";
import { HiDotsVertical } from "react-icons/hi";
import {
  Tooltip
} from "@mui/material";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import moment from "moment";
import { VscSaveAs } from "react-icons/vsc";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  TotalAmountOfBatch: "",
  TotalPendingOfBatch: "",
  TotalPaidOfBatch: "",
  loading: false,
  validate: false,
};
const url = import.meta.env.VITE_API_URL;

export default function TrackTrasaction() {
  const navigator = useNavigate();
  const today = new Date();
  const firstDayOfThisMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );
  const formatedDay = moment(firstDayOfThisMonth).format("YYYY-MM-DD");
  const formatDate = (date) => date.toISOString().split("T")[0];
  const [state, dispatch] = useReducer(Reducer, initState);
  const [page, setPage] = React.useState(1);
  const [startDate, setStartDate] = useState(formatedDay);
  const [endDate, setEndDate] = useState(formatDate(today));
  const [paymentToggle, setPaymentToggle] = useState("online");
  const [minDate, setMindate] = useState("");
  const [maxDate, setMaxdate] = useState("");
  const [todayDate, setTodayDate] = useState(true);
  const [yesterdayDate, setYesterDaydate] = useState(false);
  const [editPaymentModal, setEditPaymentModal] = React.useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [paymentloader, setPaymentLoader] = useState(false);
  const [paymentId, setPaymentId] = useState("");

  const [formData, setFormData] = useState({
    paymentRefNumber: "",
    paymentRefNumberErr: false,
    paymentRefNumberErrMsg: "",
  });
  const handleChange = (event, value) => {
    setPage(value);
  };

  useEffect(() => {
    getFilterwithPaginationList();
  }, [page]);

  const getFilterwithPaginationList = async (
    today = todayDate,
    yesterDay = yesterdayDate
  ) => {
    let date_start;
    let date_end;
    // console.log('today', today, yesterDay)
    if (today) {
      date_start = moment().format("YYYY-MM-DD");
      date_end = moment().format("YYYY-MM-DD");
    } else if (yesterDay) {
      date_start = moment().subtract(1, "day").format("YYYY-MM-DD"); // Yesterday's date
      date_end = moment().subtract(1, "day").format("YYYY-MM-DD");
    } else {
      date_start = startDate;
      date_end = endDate;
    }
    dispatch({ type: "LOAD", payload: true });
    const response = await GetTransactionList({
      paymentType: "", //"online/offline"
      startDate: date_start,
      endDate: date_end,
      page: page,
      limit: 100000,
    });
    console.log("response admissionlist", response);
    if (response.status === 200) {
      // setIsError(true)
      if (response?.data) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "SubscriptionsList",
            value: response.data.transactions_online,
          },
        });

        dispatch({
          type: "SETDATA",
          payload: {
            name: "transactionOffline",
            value: response.data.transactions_offline,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalItem", value: response.data.total_count },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "sum", value: response.data.sum },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalOnline", value: response.data.total_online },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "total_recharge_online",
            value: response.data.total_recharge_online,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "total_signup_online",
            value: response.data.total_signup_online,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "total_recharge_offline",
            value: response.data.total_recharge_offline,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "total_signup_offline",
            value: response.data.total_signup_offline,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "total_online_sum",
            value: response.data.total_online_sum,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalOffline", value: response.data.total_offline },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "total_offline_sum",
            value: response.data.total_offline_sum,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "TotalAmountOfBatch",
            value: response.data.total_fees,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "TotalPendingOfBatch",
            value: response.data.pending_payment,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "TotalPaidOfBatch",
            value: response.data.total_paid,
          },
        });
      } else {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "SubscriptionsList", value: [] },
        });
        dispatch({ type: "SETDATA", payload: { name: "totalItem", value: 0 } });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalOnline", value: 0 },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "total_recharge_online",
            value: 0,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "total_signup_online",
            value: 0,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "sum", value: 0 },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalOffline", value: 0 },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "total_recharge_offline",
            value: 0,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "total_signup_offline",
            value: 0,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "TotalAmountOfBatch", value: 0 },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "TotalPendingOfBatch", value: 0 },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "TotalPaidOfBatch", value: 0 },
        });
      }
    } else {
      dispatch({ type: "LOAD", payload: false });
      ToastHot.error("Something went wrong");
      // toast.error("Something went wrong");
    }
  };
  const handelChangeInput = (_event) => {
    setFormData((_prevState) => ({
      ..._prevState,
      [_event.target.name]: _event.target.value,
      [`${_event.target.name}Err`]: false,
      [`${_event.target.name}ErrMsg`]: "",
    }));
  };
  const searchDateWise = () => {
    getFilterwithPaginationList(false, false);
    setTodayDate(false)
    setYesterDaydate(false)
  };
  const handleClose = () => {
    setEditPaymentModal(false);
    setPreviewImage(null);

  };
  const handleOpenEditModal = (data) => {
    // console.log("data", data, admissiondata);
    setEditPaymentModal(true);
    setFormData({
      paymentRefNumber: data?.ref_id,
      paymentRefNumberErr: false,
      paymentRefNumberErrMsg: "",
    });
    const payUrl = process.env.REACT_APP_FILE_PATH + `storage/payment_slip/`
    setPreviewImage(payUrl + data?.payment_slip);
    setPaymentId(data?.id);
  }
  const makePaymentHandler = async () => {

    setPaymentLoader(true)
    let newData = new FormData();
    newData.append("payment_id", paymentId);
    newData.append("ref_id", formData.paymentRefNumber);
    const response = await EditPayment(newData);
    if (response && response.status === 200) {
      ToastHot.success("Edit successfull");
      setPreviewImage(null);
      getFilterwithPaginationList();
      setFormData({
        paymentRefNumber: "",
        paymentRefNumberErr: false,
        paymentRefNumberErrMsg: "",
      });
      setEditPaymentModal(false);
      setPaymentLoader(false)
    } else {
      ToastHot.error("Something went wrong");
      setPaymentLoader(false)
    }
  };
  return (
    <>
      <Helmet>
        <title>Track Payment</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Track Payment</h3>
            <div className="responsive left-actions ml-auto">
              <button
                className={yesterdayDate ? "themeBtn" : "themeBtnOutline"}
                onClick={() => {
                  setTodayDate(false);
                  setYesterDaydate(!yesterdayDate);
                  getFilterwithPaginationList(false, !yesterdayDate);
                }}
              >
                Yesterday
              </button>

              <button
                className={todayDate ? "themeBtn" : "themeBtnOutline"}
                onClick={() => {
                  setTodayDate(!todayDate);
                  setYesterDaydate(false);
                  getFilterwithPaginationList(!todayDate, false);
                }}
              >
                Today
              </button>
            </div>
          </div>
          <div className="right">
            <div className="rightInner">
              <button
                className={yesterdayDate ? "themeBtn onlyfor-desktop" : "themeBtnOutline onlyfor-desktop"}
                onClick={() => {
                  setTodayDate(false);
                  setYesterDaydate(!yesterdayDate);
                  getFilterwithPaginationList(false, !yesterdayDate);
                }}
              >
                Yesterday
              </button>

              <button
                className={todayDate ? "themeBtn onlyfor-desktop" : "themeBtnOutline onlyfor-desktop"}
                onClick={() => {
                  setTodayDate(!todayDate);
                  setYesterDaydate(false);
                  getFilterwithPaginationList(!todayDate, false);
                }}
              >
                Today
              </button>

              {/* <div className="searchGroup">
                <div>
                  <i className="material-icons">search</i>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search"
                    id="searchTerm"
                    name="searchTerm"
                    onChange={optimizedVersion}
                  />
                </div>
              </div> */}

              <div className="dateFilter">
                <div className="colItem">
                  <div className="form-group">
                    <input
                      type="date"
                      value={startDate}
                      className="form-control"
                      name="Start Date"
                      placeholder="Start Date"
                      min={minDate}
                      max={maxDate}
                      onChange={(e) => {
                        setTodayDate(false);
                        setYesterDaydate(false);
                        setStartDate(e.target.value);
                      }}
                    ></input>
                  </div>
                </div>
                <div className="colItem">
                  <label>To</label>
                </div>
                <div className="colItem">
                  <div className="form-group">
                    <input
                      type="date"
                      value={endDate}
                      className="form-control"
                      name="End Date"
                      min={minDate || maxDate}
                      max={maxDate}
                      placeholder="End Date"
                      onChange={(e) => {
                        setTodayDate(false);
                        setYesterDaydate(false);
                        setEndDate(e.target.value);
                      }}
                    ></input>
                  </div>
                </div>
                <div className="colItem">
                  <button
                    className="themeBtn"
                    type="button"
                    onClick={searchDateWise}
                  >
                    <i className="material-icons">search</i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="admission_thumb_row">
          <div className="admission_thumb_col">
            <div className="box remove-flex-row">
              <div className="flex-row">
                <div className="left_block">
                  <p>All Payment</p>
                  <h2>
                    {state?.sum}({state?.totalItem})
                  </h2>
                </div>
                <div className="right_block">
                  <div className="icon_block">
                    <DashboardOutlinedIcon />
                  </div>
                </div>
              </div>
              <div className="bottom-status-indicate-with-value">
                <div className="indicate-col">
                  <h4>Signup</h4>
                  <div className="no">
                    {Number(
                      state.total_signup_online + state.total_signup_offline
                    )}
                  </div>
                </div>
                <div className="indicate-col">
                  <h4>Payment</h4>
                  <div className="no">
                    {Number(
                      state.total_recharge_online + state.total_recharge_offline
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="admission_thumb_col">
            <div className="box remove-flex-row">
              <div className="flex-row">
                <div className="left_block">
                  <p>Onlline Payment</p>
                  <h2>
                    {state?.total_online_sum}({state?.totalOnline})
                  </h2>
                </div>
                <div className="right_block">
                  <div className="icon_block">
                    <DashboardOutlinedIcon />
                  </div>
                </div>
              </div>
              <div className="bottom-status-indicate-with-value">
                <div className="indicate-col">
                  <h4>Signup</h4>
                  <div className="no">{state.total_signup_online}</div>
                </div>
                <div className="indicate-col">
                  <h4>Payment</h4>
                  <div className="no">{state.total_recharge_online}</div>
                </div>
              </div>
            </div>
          </div>
          <div className="admission_thumb_col">
            <div className="box remove-flex-row">
              <div className="flex-row">
                <div className="left_block">
                  <p>Offline Payment</p>
                  <h2>
                    {state?.total_offline_sum}({state?.totalOffline})
                  </h2>
                </div>
                <div className="right_block">
                  <div className="icon_block">
                    <PaidOutlinedIcon />
                  </div>
                </div>
              </div>
              <div className="bottom-status-indicate-with-value">
                <div className="indicate-col">
                  <h4>Signup</h4>
                  <div className="no">{state.total_signup_offline}</div>
                </div>
                <div className="indicate-col">
                  <h4>Payment</h4>
                  <div className="no">{state.total_recharge_offline}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="common-tab-s2">
          <div className="common-tab-s2-col">
            <button
              className={
                paymentToggle == "online"
                  ? "common-tab-s2-btn active"
                  : "common-tab-s2-btn"
              }
              onClick={() => setPaymentToggle("online")}
            >
              Online Payment
            </button>
          </div>
          <div className="common-tab-s2-col">
            <button
              className={
                paymentToggle == "offline"
                  ? "common-tab-s2-btn active"
                  : "common-tab-s2-btn"
              }
              onClick={() => setPaymentToggle("offline")}
            >
              Offline Payment
            </button>
          </div>
        </div>
        {paymentToggle == "online" && (
          <div className="listingMain">
            <div className="page-header-s1">
              <h3>Online Payment Lists</h3>
            </div>
            {state.loading && <LoadingScreen />}
            <div className="customTable allaccountsTable table-responsive scrollbox">
              <table className="table">
                <thead>
                  <tr className="sticky">
                    <th className="sticky w80px" style={{ left: "0" }}>
                      Sl No
                    </th>
                    <th className="sticky w160px" style={{ left: "80px" }}>
                      Name
                    </th>
                    <th
                      className="sticky w160px"
                      style={{ left: "calc(80px + 160px)" }}
                    >
                      Phone Number
                    </th>
                    <th>Payment Date</th>
                    <th>Payment Ref</th>
                    <th>Current paid</th>
                    <th>Total Paid</th>
                    <th>Pending Payment</th>
                    <th>Type</th>
                    <th>Verified</th>
                    <th className="text-center sticky position-right-0">Action</th>

                  </tr>
                </thead>
                <tbody>
                  {state.SubscriptionsList &&
                    state.SubscriptionsList.length > 0 &&
                    state.SubscriptionsList.map((listing, index) => (
                      <tr>
                        <td
                          data-th="Sl No"
                          className="w80px sticky position-left-0 prewrap-text"
                        >
                          {index + 1}
                        </td>
                        <td
                          data-th="Name"
                          className="sticky w160px"
                          style={{ left: "80px" }}
                        >
                          <Link
                            className="link-with-icon"
                            to={`/user/payment-list?id=${listing?.admission_id}`}
                            target="_blank"
                          >
                            <div className="link-text">
                              {listing?.admission?.name}
                            </div>
                            <div className="icon">
                              <FiArrowRight />
                            </div>
                          </Link>
                        </td>
                        <td
                          data-th="Phone Number"
                          className="sticky w160px"
                          style={{ left: "calc(80px + 160px)" }}
                        >
                          {listing?.admission?.phone}
                        </td>
                        <td data-th="Payment Date" className="w320px">
                          {listing?.payment_date}
                        </td>
                        <td data-th="Current paid" className="w320px">
                          <div className="h3-with-icon">
                            {listing?.ref_id}
                            <Tooltip componentsProps={{
                              tooltip: {
                                sx: {
                                  lineHeight: "20px",
                                  fontSize: "13px",
                                  bgcolor: '#080b1e',
                                  '& .MuiTooltip-arrow': {
                                    color: '#080b1e',
                                  },
                                },
                              },
                            }} arrow title={"Update Ref"} >
                              <button className="themeBtn icon-btn"
                                onClick={() => handleOpenEditModal(listing)}>
                                <VscSaveAs />
                              </button>
                            </Tooltip>
                          </div>
                        </td>
                        <td data-th="Current paid" className="w320px">
                          {listing?.payment}
                        </td>
                        <td data-th="Total Paid" className="w320px">
                          {listing?.admission?.total_paid}
                        </td>
                        <td data-th="Pending Payment" className="w200px">
                          {Number(listing?.admission?.total_fees) -
                            Number(listing?.admission?.total_paid)}
                        </td>
                        <td data-th="Type" className="w320px">
                          {listing?.payment_type}
                        </td>
                        <td data-th="Verified" className="w320px">
                          {listing?.is_verified == 1 ?
                            <div className="yesNotag-status yes">
                              <span className="icon"><FaRegCheckCircle /></span>
                              <span className="text">Yes</span>
                            </div>
                            :
                            <div className="yesNotag-status no">
                              <span className="icon"><GrClose /></span>
                              <span className="text">No</span>
                            </div>
                          }
                        </td>
                        <td
                          className="actionTd w60px sticky position-right-0"
                          data-th="Action"
                        >
                          <PopupState
                            variant="popover"
                            popupId="demo-popup-menu"
                          >
                            {(popupState) => (
                              <div className="more-dropdown">
                                <Button
                                  type="button"
                                  className="icon-btn"
                                  {...bindTrigger(popupState)}
                                >
                                  <span className="icon">
                                    <HiDotsVertical />
                                  </span>
                                </Button>
                                <Menu
                                  {...bindMenu(popupState)}
                                  className="theme-menu-dropdown-s1"
                                  anchorOrigin={{
                                    vertical: "bottom",
                                    horizontal: "right",
                                  }}
                                  transformOrigin={{
                                    vertical: "top",
                                    horizontal: "right",
                                  }}
                                >
                                  <MenuItem
                                  >
                                    <Box className="text-container">
                                      Edit
                                    </Box>
                                  </MenuItem>
                                </Menu>
                              </div>
                            )}
                          </PopupState>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {state.SubscriptionsList &&
                state.SubscriptionsList.length === 0 && (
                  <div className="nodata-found-table">
                    <img src="https://img.freepik.com/premium-vector/no-data-found-empty-file-folder-concept-design-vector-illustration_620585-1698.jpg" />
                    <h3>no data is still added!</h3>
                  </div>
                )}
            </div>

            {/* {state.SubscriptionsList && state.SubscriptionsList.length > 0 && (
            <div className="tablePagination">
              <div className="left">
                <p>
                  Results {page !== 1 ? page * 10 - 9 : page} -{" "}
                  {state.totalItem > page * 10 ? page * 10 : state.totalItem} of{" "}
                  {state.totalItem}
                </p>
              </div>
              <div className="right">
                <div className="paginationNavigation">
                  <nav aria-label="Page navigation example">
                    <Stack spacing={2}>
                      <Pagination
                        count={
                          parseInt(state.totalItem % 10) === 0
                            ? parseInt(state.totalItem / 10)
                            : parseInt(state.totalItem / 10 + 1)
                        }
                        page={page}
                        onChange={handleChange}
                        variant="outlined"
                        color="primary"
                      />
                    </Stack>
                  </nav>
                </div>
              </div>
            </div>
          )} */}
          </div>
        )}
        {paymentToggle == "offline" && (
          <div className="listingMain">
            <div className="page-header-s1">
              <h3>Offline Payment Lists</h3>
            </div>
            {state.loading && <LoadingScreen />}
            <div className="customTable allaccountsTable table-responsive scrollbox">
              <table className="table">
                <thead>
                  <tr className="sticky">
                    <th className="sticky w80px" style={{ left: "0" }}>
                      Sl No
                    </th>
                    <th className="sticky w160px" style={{ left: "80px" }}>
                      Name
                    </th>
                    <th
                      className="sticky w160px"
                      style={{ left: "calc(80px + 160px)" }}
                    >
                      Phone Number
                    </th>
                    <th>Payment Date</th>
                    <th>Current paid</th>
                    <th>Total Paid</th>
                    <th>Pending Payment</th>
                    <th>Type</th>
                    <th>Verified</th>
                  </tr>
                </thead>
                <tbody>
                  {state.transactionOffline &&
                    state.transactionOffline.length > 0 &&
                    state.transactionOffline.map((listing, index) => (
                      <tr>
                        <td
                          data-th="Sl No"
                          className="w80px sticky position-left-0 prewrap-text"
                        >
                          {index + 1}
                        </td>
                        <td
                          data-th="Name"
                          className="sticky w160px"
                          style={{ left: "80px" }}
                        >
                          <button
                            className="link-with-icon"
                            onClick={() => {
                              navigator("/user/payment-list", {
                                state: listing?.admission,
                              });
                            }}
                          >
                            <div className="link-text">
                              {listing?.admission?.name}
                            </div>
                            <div className="icon">
                              <FiArrowRight />
                            </div>
                          </button>
                        </td>
                        <td
                          data-th="Phone Number"
                          className="sticky w160px"
                          style={{ left: "calc(80px + 160px)" }}
                        >
                          {listing?.admission?.phone}
                        </td>
                        <td data-th="Payment Date" className="w320px">
                          {listing?.payment_date}
                        </td>
                        <td data-th="Current paid" className="w320px">
                          {listing?.payment}
                        </td>
                        <td data-th="Total Paid" className="w320px">
                          {listing?.admission?.total_paid}
                        </td>
                        <td data-th="Pending Payment" className="w200px">
                          {Number(listing?.admission?.total_fees) -
                            Number(listing?.admission?.total_paid)}
                        </td>

                        <td data-th="Type" className="w320px">
                          {listing?.payment_type}
                        </td>
                        <td data-th="Verified" className="w320px">
                          {listing?.is_verified == 1 ? 'Yes' : 'No'}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {state.transactionOffline &&
                state.transactionOffline.length === 0 && (
                  <div className="nodata-found-table">
                    <img src="https://img.freepik.com/premium-vector/no-data-found-empty-file-folder-concept-design-vector-illustration_620585-1698.jpg" />
                    <h3>no data is still added!</h3>
                  </div>
                )}
            </div>
          </div>
        )}
      </div>
      <Dialog
        open={editPaymentModal}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="updateRefNumber-modal"
      >
        <DialogTitle id="alert-dialog-title">
          Update Ref Number
        </DialogTitle>
        <DialogContent>
          <div className="update-ref-number-preview-wrapper">
            <div className="image-container">
              <div className="img-box">
                <img src={previewImage} />
              </div>
            </div>
            <div className="text-container">
              <div className="row">

                <div className="col-xs-12">
                  <div className="mb-3">
                    <label>Payment Reference number</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.paymentRefNumber}
                      name="paymentRefNumber"
                      onChange={handelChangeInput}
                    ></input>
                  </div>
                  <p className="error-msg">{formData?.paymentRefNumberErrMsg}</p>
                </div>
              </div>
            </div>
          </div>

        </DialogContent>
        <DialogActions>
          <button
            className="themeBtnOutline"
            onClick={() => setEditPaymentModal(false)}
          >
            Close
          </button>
          <button className="themeBtn" onClick={makePaymentHandler} autoFocus>
            {paymentloader ? (
              <Loader
                loaderWidth={"30px"}
                loaderHeight={"30px"}
                position={"relative"}
              />
            ) : (
              "Update"
            )}
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
}
