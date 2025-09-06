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

import {
  AddPayment,
  AssignBatch,
  DeleteAdmissionFormHandler,
  DeleteCollegeHandler,
  DeleteCourseHandler,
  DeleteSemesterHandler,
  DeleteStreamHandler,
  ExportAdmissions,
  GetAdmissionList,
  GetBatchList,
  GetCollegeList,
  GetCourseList,
  GetSemesterList,
  GetStreamList,
  GetTransactionList,
  GetVerifyPaymentList,
  postLeadExcel,
  postPaymentExcel,
} from "../../../actions/mainAction";
import Loader from "../../../utils/Loader";
import { GetAdmissionCount, GetStafList, RefreshVerifyPayment } from "../../../actions/authAction";
import { useSelector } from "react-redux";
import { handelError } from "../../../helpers/common";
import { paymentFormValidate } from "../../../validation/admitionFormValidate";
import { ZodError } from "zod";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import BeenhereOutlinedIcon from "@mui/icons-material/BeenhereOutlined";
import ReportGmailerrorredOutlinedIcon from "@mui/icons-material/ReportGmailerrorredOutlined";
import { HiDotsVertical } from "react-icons/hi";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import moment from "moment";
import { Refresh } from "@mui/icons-material";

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

export default function VerifyPayment() {
  const navigator = useNavigate();
  const today = new Date();
  const firstDayOfThisMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );
  const formatedDay = moment(firstDayOfThisMonth).format("YYYY-MM-DD");
  const formatDate = (date) => date.toISOString().split("T")[0];
  const fileRef = useRef()
  const [state, dispatch] = useReducer(Reducer, initState);
  const [page, setPage] = React.useState(1);
  const [startDate, setStartDate] = useState(formatedDay);
  const [endDate, setEndDate] = useState(formatDate(today));
  const [paymentToggle, setPaymentToggle] = useState("verify");
  const [minDate, setMindate] = useState("");
  const [maxDate, setMaxdate] = useState("");
  const [todayDate, setTodayDate] = useState(true);
  const [yesterdayDate, setYesterDaydate] = useState(false);
  const [uploadFileModal, setUploadFileModal] = useState(false);
  const [fileLoader, setFileLoader] = useState(false)
  const [excelFile, setExcelFile] = useState(null)
  const handleChange = (event, value) => {
    setPage(value);
  };

  useEffect(() => {
    getFilterwithPaginationList();
  }, [page, paymentToggle]);

  const getFilterwithPaginationList = async (
    today = todayDate,
    yesterDay = yesterdayDate
  ) => {
    // let date_start;
    // let date_end;
    // if (today) {
    //   date_start = moment().format("YYYY-MM-DD");
    //   date_end = moment().format("YYYY-MM-DD");
    // } else if (yesterDay) {
    //   date_start = moment().subtract(1, "day").format("YYYY-MM-DD"); // Yesterday's date
    //   date_end = moment().subtract(1, "day").format("YYYY-MM-DD");
    // } else {
    //   date_start = startDate;
    //   date_end = endDate;
    // }
    dispatch({ type: "LOAD", payload: true });
    const response = await GetVerifyPaymentList({
      paymentType: paymentToggle == "verify" ? 1 : 0,
      page: page,
      limit: 10,
    });
    console.log("response admissionlist", response.data);
    if (response.data.status === 200) {
      // setIsError(true)
      if (response?.data) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "SubscriptionsList",
            value: response.data.admissionPayments,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalItem", value: response.data.total_count },
        });

      } else {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "SubscriptionsList", value: [] },
        });
        dispatch({ type: "SETDATA", payload: { name: "totalItem", value: 0 } });

      }
    } else {
      dispatch({ type: "LOAD", payload: false });
      ToastHot.error("Something went wrong");
      // toast.error("Something went wrong");
    }
  };

  const searchDateWise = () => {
    getFilterwithPaginationList();
  };

  const uploadfileHandler = async () => {
    const formData = new FormData();

    formData.append("file", excelFile);

    const response = await postPaymentExcel(formData);

    if (response?.data?.status === 200) {
      toast.success(response?.data?.message);
      setUploadFileModal(false)
      getFilterwithPaginationList()
      setExcelFile(null);
      fileRef.current.value = null
    }

  }
  const handleRefreshData = async () => {
    const response = await RefreshVerifyPayment();
    if (response && response.data) {
      if (response.data.status === 200) {
        console.log('response?.data?.data', response?.data?.data)
        // setStaffList(response?.data?.data);
        getFilterwithPaginationList()
      } else {
        // setStaffList([]);
      }
    } else {
      console.log("error");
    }
  }

  return (
    <>
      <Helmet>
        <title>Track Payment</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Track Payment</h3>
          </div>
        </div>
        <div className="tab-with-right-action-btn">
          <div className="common-tab-s2">
            <div className="common-tab-s2-col">
              <button
                className={
                  paymentToggle == "verify"
                    ? "common-tab-s2-btn active"
                    : "common-tab-s2-btn"
                }
                onClick={() => setPaymentToggle("verify")}
              >
                Verify Payment
              </button>
            </div>

            <div className="common-tab-s2-col">
              <button
                className={
                  paymentToggle == "unverify"
                    ? "common-tab-s2-btn active"
                    : "common-tab-s2-btn"
                }
                onClick={() => setPaymentToggle("unverify")}
              >
                Un Verify Payment
              </button>
            </div>
          </div>
          <div className="right-action"></div>
          <button
            className={"themeBtn"}
            onClick={() => setUploadFileModal(true)}
          >
            Upload File
          </button>
        </div>


        {paymentToggle == "verify" && (
          <div className="listingMain">
            <div className="page-header-s1">
              <div className="h3-with-icon">
                <h3>Verified Payment</h3>
              </div>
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
                      Transaction Id
                    </th>
                    <th className="sticky w160px" style={{ left: "80px" }}>
                      UPI Transaction Id
                    </th>
                    <th
                      className="sticky w160px"
                      style={{ left: "calc(80px + 160px)" }}
                    >
                      Date
                    </th>
                    <th
                      className="sticky w160px"
                      style={{ left: "calc(80px + 160px)" }}
                    >
                      Transaction date
                    </th>
                    <th>Amount</th>
                    <th
                      className="sticky w160px"
                      style={{ left: "calc(80px + 160px)" }}
                    >
                      Value date
                    </th>
                    <th>Remark</th>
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
                          <button
                            className="link-with-icon"
                          // onClick={() => {
                          //   navigator("/user/payment-list", {
                          //     state: listing?.admission,
                          //   });
                          // }}
                          >
                            <div className="link-text">
                              {listing?.transaction_id}
                            </div>
                            {/* <div className="icon">
                              <FiArrowRight />
                            </div> */}
                          </button>
                        </td>
                        <td
                          data-th="Upi Transaction Id"
                          className="sticky w160px"
                          style={{ left: "calc(80px + 160px)" }}
                        >
                          {listing?.upi_transaction_id}
                        </td>
                        <td
                          data-th="Phone Number"
                          className="sticky w160px"
                          style={{ left: "calc(80px + 160px)" }}
                        >
                          {listing?.transaction_date}
                        </td>
                        <td
                          data-th="Phone Number"
                          className="sticky w160px"
                          style={{ left: "calc(80px + 160px)" }}
                        >
                          {moment(listing?.transaction_posted_date).format('YYYY-MM-DD hh:mm a')}
                        </td>
                        <td data-th="Current paid" className="w320px">
                          {listing?.deposit_amt_inr}
                        </td>
                        <td
                          data-th="Phone Number"
                          className="sticky w160px"
                          style={{ left: "calc(80px + 160px)" }}
                        >
                          {listing?.value_date}
                        </td>

                        <td data-th="Type" className="w320px">
                          {listing?.transaction_remarks}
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

            {state.SubscriptionsList && state.SubscriptionsList.length > 0 && (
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
            )}
          </div>
        )}
        {paymentToggle == "unverify" && (
          <div className="listingMain">
            <div className="page-header-s1">
              <div className="h3-with-icon">
                <h3>Un verified Payment</h3>
                <button className="themeBtn icon-btn"
                  onClick={() => handleRefreshData()}
                ><Refresh /></button>
              </div>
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
                      Transaction Id
                    </th>
                    <th className="sticky w160px" style={{ left: "80px" }}>
                      UPI Transaction Id
                    </th>
                    <th
                      className="sticky w160px"
                      style={{ left: "calc(80px + 160px)" }}
                    >
                      Date
                    </th>
                    <th
                      className="sticky w160px"
                      style={{ left: "calc(80px + 160px)" }}
                    >
                      Transaction date
                    </th>
                    <th>Amount</th>
                    <th
                      className="sticky w160px"
                      style={{ left: "calc(80px + 160px)" }}
                    >
                      Value date
                    </th>
                    <th>Remark</th>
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
                          <button
                            className="link-with-icon"
                          // onClick={() => {
                          //   navigator("/user/payment-list", {
                          //     state: listing?.admission,
                          //   });
                          // }}
                          >
                            <div className="link-text">
                              {listing?.transaction_id}
                            </div>
                            {/* <div className="icon">
                              <FiArrowRight />
                            </div> */}
                          </button>
                        </td>
                        <td
                          data-th="Upi Transaction Id"
                          className="sticky w160px"
                          style={{ left: "calc(80px + 160px)" }}
                        >
                          {listing?.upi_transaction_id}
                        </td>
                        <td
                          data-th="Phone Number"
                          className="sticky w160px"
                          style={{ left: "calc(80px + 160px)" }}
                        >
                          {listing?.transaction_date}
                        </td>
                        <td
                          data-th="Phone Number"
                          className="sticky w160px"
                          style={{ left: "calc(80px + 160px)" }}
                        >
                          {moment(listing?.transaction_posted_date).format('YYYY-MM-DD hh:mm a')}
                        </td>
                        <td data-th="Current paid" className="w320px">
                          {listing?.deposit_amt_inr}
                        </td>
                        <td
                          data-th="Phone Number"
                          className="sticky w160px"
                          style={{ left: "calc(80px + 160px)" }}
                        >
                          {listing?.value_date}
                        </td>

                        <td data-th="Type" className="w320px">
                          {listing?.transaction_remarks}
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
              {state.SubscriptionsList && state.SubscriptionsList.length > 0 && (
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
              )}
            </div>
          </div>
        )}
      </div>

      <Dialog
        open={uploadFileModal}
        onClose={() => setUploadFileModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">Verify Payment</DialogTitle>
        <DialogContent>
          <div className="row">
            <div className="form-group">
              <label>
                Upload File

              </label>

              <input
                className="form-control"
                name="file"
                type="file"
                ref={fileRef}
                onChange={(e) => setExcelFile(e.target.files[0])}
              />
            </div>
          </div>
        </DialogContent>
        <DialogActions>
          <button
            className="themeBtnOutline"
            onClick={() => setUploadFileModal(false)}
          >
            Close
          </button>

          <button className="themeBtn" onClick={uploadfileHandler} autoFocus>
            {fileLoader ? (
              <Loader
                loaderWidth={"30px"}
                loaderHeight={"30px"}
                position={"relative"}
              />
            ) : (
              "Submit"
            )}
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
}
