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
import { LuCalendarFold } from "react-icons/lu";
import { GrClose } from "react-icons/gr";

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
  GetAllFollowUpStatus,
  GetAllSchedulePaymentAdmin,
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
import { FaRegCheckCircle } from "react-icons/fa";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import moment from "moment";
import { IoCloseCircleOutline } from "react-icons/io5";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  TotalAmountOfBatch: "",
  TotalPendingOfBatch: "",
  TotalPaidOfBatch: "",
  loading: false,
  validate: false,
  assignedToMe: false,
};
const url = import.meta.env.VITE_API_URL;

export default function FollowUpList() {
  const navigator = useNavigate();
  const today = new Date();

  // Add one month to today's date
  const oneMonthLater = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    today.getDate()
  );

  // Format the date using moment.js
  const formattedDay = moment().add(7, "days").format("YYYY-MM-DD");
  const formatDate = (date) => date.toISOString().split("T")[0];
  const [state, dispatch] = useReducer(Reducer, initState);
  const [page, setPage] = React.useState(1);
  const [startDate, setStartDate] = useState(formatDate(today));
  const [endDate, setEndDate] = useState(formattedDay);
  const [paymentToggle, setPaymentToggle] = useState("online");
  const [minDate, setMindate] = useState("");
  const [maxDate, setMaxdate] = useState("");
  const [todayDate, setTodayDate] = useState(false);
  const [yesterdayDate, setYesterDaydate] = useState(false);
  const [nextSevenDays, setNextSevenDays] = useState(true);
  const [followUpUserData, setFolloupUser] = useState(null)
  const handleChange = (event, value) => {
    setPage(value);
  };

  useEffect(() => {
    getFilterwithPaginationList();
  }, [page, state.assignedToMe]);

  const getFilterwithPaginationList = async (
    today = todayDate,
    pastDays = yesterdayDate,
    next7Days = nextSevenDays,
  ) => {
    let date_start;
    let date_end;

    if (today) {
      // Filter for today
      date_start = moment().format("YYYY-MM-DD");
      date_end = moment().format("YYYY-MM-DD");
    } else if (pastDays) {
      // Filter for the past 90 days
      date_start = moment().subtract(90, "days").format("YYYY-MM-DD");
      date_end = moment().format("YYYY-MM-DD");
    } else if (next7Days) {
      // Filter for the next 7 days
      date_start = moment().format("YYYY-MM-DD");
      date_end = moment().add(7, "days").format("YYYY-MM-DD");
    } else {
      // Default case
      date_start = startDate;
      date_end = endDate;
    }

    dispatch({ type: "LOAD", payload: true });
    const response = await GetAllFollowUpStatus({
      startDate: date_start,
      endDate: date_end,
      page: page,
      limit: 10000,
      for_me_only: state.assignedToMe,
    });
    console.log("response scheduled pay", response);
    if (response.status === 200) {
      // setIsError(true)
      if (response?.data) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "SubscriptionsList",
            value: response.data.data,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalItem", value: response.data.totalCount },
        });
        setFolloupUser(response.data.data?.length > 0 ? response.data.data[0] : null)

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
  const handleChangeForFilter = (e) => {
    dispatch({ type: "ONCHANGE_CHECKBOX", payload: e });
  };
  return (
    <>
      <Helmet>
        <title>Up Comming Follow up Leads</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Up Comming Follow up Leads</h3>
          </div>
          <div className="right">
            <div className="rightInner">
              <button className="custom-toggle-check-btn w75px">
                <input
                  type="checkbox"
                  className="toggle-controller"
                  checked={state.assignedToMe}
                  value={state.assignedToMe}
                  onChange={handleChangeForFilter}
                  name="assignedToMe"
                />
                <div className="toggle-inner">
                  <span>
                    <span>For Me</span>
                  </span>
                </div>
              </button>
              <button
                className={yesterdayDate ? "themeBtn" : "themeBtnOutline"}
                onClick={() => {
                  setTodayDate(false);
                  setYesterDaydate(!yesterdayDate);
                  setNextSevenDays(false);

                  getFilterwithPaginationList(false, !yesterdayDate, false);
                }}
              >
                Missed Follow-Up
              </button>

              <button
                className={todayDate ? "themeBtn" : "themeBtnOutline"}
                onClick={() => {
                  setTodayDate(!todayDate);
                  setYesterDaydate(false);
                  setNextSevenDays(false);
                  getFilterwithPaginationList(!todayDate, false, false);
                }}
              >
                Today
              </button>
              <button
                className={nextSevenDays ? "themeBtn" : "themeBtnOutline"}
                onClick={() => {
                  setNextSevenDays(!nextSevenDays);
                  setYesterDaydate(false);
                  setTodayDate(false);
                  getFilterwithPaginationList(false, false, !nextSevenDays);
                }}
              >
                Next 7days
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

              {/* <div className="dateFilter">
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
                        setNextSevenDays(false);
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
                        setNextSevenDays(false);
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
              </div> */}
            </div>
          </div>
        </div>

        <div className="admission_thumb_row onlyfor-desktop">
          <div className="admission_thumb_col">
            <div className="box">
              <div className="left_block">
                <p>Upcomming Follow Up Leads</p>
                <h2>
                  ({state?.totalItem})
                </h2>
              </div>
              <div className="right_block">
                <div className="icon_block">
                  <PaidOutlinedIcon />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="listingMain">
          {state.loading && <LoadingScreen />}
          <div className="two-tab-space-between center">
            <div className="theme-tab-s1">
              {state.SubscriptionsList &&
                state.SubscriptionsList.length > 0 &&
                state.SubscriptionsList.map((it, ind) => (
                  <button type="button"
                    className={`theme-tab-s1-btn ${followUpUserData?.follow_up_user == it?.follow_up_user ? 'active' : ''}`}
                    key={ind}
                    onClick={() => setFolloupUser(it)}
                  >{it?.follow_up_user}</button>
                )
                )}
            </div>
            <div className="admission_thumb_row onlyfor-responsive">
              <div className="admission_thumb_col">
                <div className="box">
                  <div className="left_block">
                    <p>Upcomming Follow Up Leads</p>
                    <h2>
                      ({state?.totalItem})
                    </h2>
                  </div>
                  <div className="right_block">
                    <div className="icon_block">
                      <PaidOutlinedIcon />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {state.SubscriptionsList &&
            state.SubscriptionsList.length > 0 &&
            state.SubscriptionsList.filter((it) => it?.follow_up_user == followUpUserData?.follow_up_user).map((it, ind) => (
              <div className="customTable allaccountsTable table-responsive scrollbox" key={ind}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Sl No</th>
                      <th className="sticky w160px" style={{ left: "80px" }}>
                        Name
                      </th>
                      <th className="sticky w160px" style={{ left: "80px" }}>
                        Follow Up Date
                      </th>
                      <th
                        className="sticky w160px"
                        style={{ left: "calc(80px + 160px)" }}
                      >
                        Email
                      </th>
                      <th
                        className="sticky w160px"
                        style={{ left: "calc(80px + 160px)" }}
                      >
                        Phone Number
                      </th>

                      <th>Stream</th>
                      <th>College</th>
                      <th>Year</th>
                      <th>Year of Passout</th>
                      <th>Session</th>
                      <th className="text-center">Admission Taken</th>


                    </tr>
                  </thead>
                  <tbody>
                    {it?.leads &&
                      it?.leads.length > 0 &&
                      it?.leads.map((listing, index) => (
                        <tr className={listing?.is_admission_taken ? "yes-tr" : "no-tr"}>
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
                              to={`/user/lead-details?id=${listing?.id}`}
                              target="_blank"
                            >
                              <div className="link-text">
                                {listing?.name}
                              </div>
                              <div className="icon">
                                <FiArrowRight />
                              </div>
                            </Link>
                          </td>
                          <td
                            data-th="Follow Up Date"
                            className="sticky w360px"
                            style={{ left: "calc(80px + 160px)" }}
                          >
                            <div className="tag-type-s1">
                              <div className="tag-box"><span className="icon"><LuCalendarFold /></span> {listing?.next_follow_up_date}</div>
                            </div>
                          </td>
                          <td
                            data-th="Email"
                            className="sticky w360px"
                            style={{ left: "calc(80px + 160px)" }}
                          >
                            {listing?.email}
                          </td>
                          <td
                            data-th="Phone Number"
                            className="sticky w160px"
                            style={{ left: "calc(80px + 160px)" }}
                          >
                            {listing?.phone}
                          </td>
                          <td data-th="Stream" className="w320px">
                            {listing?.stream?.name}
                          </td>
                          <td data-th="College" className="w320px">
                            {listing?.college?.short_name}
                          </td>
                          <td data-th="Year" className="w200px">
                            {listing?.year}
                          </td>
                          <td data-th="Year Of Passout" className="w320px">
                            {listing?.year_of_pass}
                          </td>
                          <td data-th="Session" className="w320px">
                            {listing?.session}
                          </td>
                          <td data-th="Admission Taken" className="w320px">

                            {listing?.is_admission_taken ?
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
            )
            )}
          {/* {state.SubscriptionsList && state.SubscriptionsList.length > 0 && (
            <div className="tablePagination">
              <div className="left">
                <p>
                  Results {page !== 1 ? page * 10 - 9 : page} -{" "}
                  {state.totalItem > page * 10 ? page * 10 : state.totalItem}{" "}
                  of {state.totalItem}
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
      </div>
    </>
  );
}
