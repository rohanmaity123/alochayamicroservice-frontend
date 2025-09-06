import React, { useState, useEffect, useReducer, useRef } from "react";
import { Helmet } from "react-helmet";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot, { toast } from "react-hot-toast";
import Reducer from "../../../services/Reducer";
import { Form } from "react-bootstrap";
import { FiArrowRight } from "react-icons/fi";

import {
  DeleteAllLead,
  GetCollegeList,
  GetLeadExcel,
  GetLeadsTitle,
  GetStreamList,
  GetTransactionList,
  SaveSearchData,
} from "../../../actions/mainAction";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import moment from "moment";
import Select from "react-select";
import { FaCaretDown } from "react-icons/fa";
import { RiCloseLargeFill } from "react-icons/ri";
import { useSelector } from "react-redux";
import { getYearsArray } from "../../../helpers/common";
import { GrClose } from "react-icons/gr";
import { FaRegCheckCircle } from "react-icons/fa";
import { Pagination, Stack } from "@mui/material";
const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  TotalAmountOfBatch: "",
  TotalPendingOfBatch: "",
  TotalPaidOfBatch: "",
  selectedCourse: [],
  selectedCollege: [],
  selectedStream: [],
  selectedSemester: [],
  CourseList: [],
  CollegeList: [],
  StreamList: [],
  SemesterList: [],
  assignedToMe: false,
  loading: false,
  validate: false,
};
const url = import.meta.env.VITE_API_URL;

export default function LeadListing() {
  const navigator = useNavigate();
  const { user } = useSelector((state) => state.user);

  const today = new Date();
  const firstDayOfThisMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const leadsTitleId = queryParams.get("lead_title_id") || "";
  const [seemoreDropdownFilter, setSeemoreDropdownFilter] = useState(false);
  const [selectedImportLeadsId, setSelectedImportLeadsId] = useState("");
  const formatedDay = moment(firstDayOfThisMonth).format("YYYY-MM-DD");
  const formatDate = (date) => date.toISOString().split("T")[0];
  const [state, dispatch] = useReducer(Reducer, initState);
  const [page, setPage] = React.useState(1);
  const [startDate, setStartDate] = useState(formatedDay);
  const [endDate, setEndDate] = useState(formatDate(today));
  const [paymentToggle, setPaymentToggle] = useState("leads");
  const [minDate, setMindate] = useState("");
  const [maxDate, setMaxdate] = useState("");
  const [todayDate, setTodayDate] = useState(true);
  const [yesterdayDate, setYesterDaydate] = useState(false);
  const [exportFileName, setExportFileName] = useState("");
  const [yearofpassout, setPassoutYear] = useState("");
  const handleChange = (event, value) => {
    setPage(value);
  };
  useEffect(() => {
    getsCollegeList();
    getsStreamList();
    getAllLeadsTitle();
  }, []);

  const getAllLeadsTitle = async () => {
    const response = await GetLeadsTitle(1, 10000000, "", "");
    if (response.status === 200) {
      if (response?.data) {
        dispatch({
          type: "SETDATA",
          payload: { name: "importNameList", value: response.data.data },
        });
      } else {
        dispatch({
          type: "SETDATA",
          payload: { name: "importNameList", value: [] },
        });
      }
    } else {
      dispatch({ type: "LOAD", payload: false });
      ToastHot.error("Something went wrong");
    }
  };
  const getListFormat = (listFromApi, labelName) => {
    let list = [];
    // gender
    listFromApi &&
      listFromApi.length > 0 &&
      listFromApi.map((data) => {
        let obj = {
          id: data.id,
          label: data[labelName],
          value: data.id,
        };
        list.push(obj);
      });
    return list;
  };
  const getsCollegeList = async () => {
    const response = await GetCollegeList(10000, 1);
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({
          type: "SETDATA",
          payload: {
            name: "CollegeList",
            value: getListFormat(response.data.data, "name"),
          },
        });
      }
    } else {
      console.log("error");
    }
  };
  const getsStreamList = async () => {
    const response = await GetStreamList(10000, 1);
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({
          type: "SETDATA",
          payload: {
            name: "StreamList",
            value: getListFormat(response.data.data, "name"),
          },
        });
      }
    } else {
      console.log("error");
    }
  };
  useEffect(() => {
    getFilterWithPaginationList();
  }, [page, paymentToggle, state.searchTerm]);

  const getFilterWithPaginationList = async (
    today = todayDate,
    yesterDay = yesterdayDate
  ) => {
    const searchParams = new URLSearchParams(window.location.search); // Can also use useSearchParams from 'next/navigation' in client component

    let date_start;
    let date_end;

    if (today) {
      date_start = moment().format("YYYY-MM-DD");
      date_end = moment().format("YYYY-MM-DD");
    } else if (yesterDay) {
      date_start = moment().subtract(1, "day").format("YYYY-MM-DD");
      date_end = moment().subtract(1, "day").format("YYYY-MM-DD");
    } else {
      date_start = startDate;
      date_end = endDate;
    }

    dispatch({ type: "LOAD", payload: true });

    // Check if query params exist
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");
    const leadTypeParam = searchParams.get("leadType");
    const collegeIdParam = searchParams.get("college_id");
    const streamIdParam = searchParams.get("stream_id");
    const yearOfPassParam = searchParams.get("year_of_pass");
    const leadTitleIdParam = searchParams.get("lead_title_id");
    const searchParam = searchParams.get("search");

    let payload;

    const hasQueryParams = pageParam || limitParam || leadTypeParam || collegeIdParam || streamIdParam || yearOfPassParam || leadTitleIdParam || searchParam;

    if (hasQueryParams) {
      payload = {
        leadType: paymentToggle === "leads" ? 0 : 1,
        startDate: date_start,
        endDate: date_end,
        page: pageParam ?? 1,
        limit: limitParam ?? 100,
        search: searchParam ?? "",
        college_id: collegeIdParam ?? "",
        stream_id: streamIdParam ?? "",
        year_of_pass: yearOfPassParam ?? "",
        lead_title_id: leadTitleIdParam ?? "",
      };
    } else {
      payload = {
        leadType: paymentToggle === "leads" ? 0 : 1,
        startDate: date_start,
        endDate: date_end,
        page: page,
        limit: 100,
        search: state.searchTerm,
        college_id: state.selectedCollege?.map((item) => item.id).join(',') || "",
        stream_id: state.selectedStream?.map((item) => item.id).join(',') || "",
        year_of_pass: yearofpassout,
        lead_title_id: leadsTitleId || selectedImportLeadsId,
      };
    }

    const response = await GetLeadExcel(payload);

    if (response?.status === 200 && response.data) {
      dispatch({ type: "LOAD", payload: false });
      dispatch({ type: "SETDATA", payload: { name: "SubscriptionsList", value: response.data.data } });
      dispatch({ type: "SETDATA", payload: { name: "totalItem", value: response.data.totalCount } });
      dispatch({ type: "SETDATA", payload: { name: "normalLeadCount", value: response.data.normalLeadCount } });
      dispatch({ type: "SETDATA", payload: { name: "duplicateLeadCount", value: response.data.duplicateLeadCount } });
    } else {
      dispatch({ type: "LOAD", payload: false });
      dispatch({ type: "SETDATA", payload: { name: "SubscriptionsList", value: [] } });
      dispatch({ type: "SETDATA", payload: { name: "totalItem", value: 0 } });
      dispatch({ type: "SETDATA", payload: { name: "normalLeadCount", value: 0 } });
      dispatch({ type: "SETDATA", payload: { name: "duplicateLeadCount", value: 0 } });
      ToastHot.error("Something went wrong");
    }
  };
  const searchDateWise = () => {
    getFilterWithPaginationList();
  };
  const debounce = (func) => {
    let timer;
    return function (...args) {
      const context = this;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        func.apply(context, args);
      }, 500);
    };
  };
  const handleChangeSearch = (e) => {
    console.log(e);
    setPage(1);
    const { value } = e.target;
    dispatch({
      type: "SETDATA",
      payload: { name: "searchTerm", value: decodeURI(value) },
    });
  };
  const optimizedVersion = React.useCallback(debounce(handleChangeSearch), []);
  const passOutYear = getYearsArray();

  const [bottomFlatingButtons, setBottomFlatingButtons] = useState(false);

  const handleSaveSearch = async () => {
    if (!exportFileName) {
      ToastHot.error("Please provide a file name.");
      return;
    }
    const collegeIds = state.selectedCollege?.map((item) => item).join(',') || "";
    const streamIds = state.selectedStream?.map((item) => item).join(',') || "";

    const leadType = paymentToggle === "leads" ? 0 : 1;
    const leadTitleId = leadsTitleId || selectedImportLeadsId;

    const queryParams = new URLSearchParams({
      page: String(page),
      limit: "100",
      leadType: String(leadType),
      college_id: collegeIds,
      stream_id: streamIds,
      year_of_pass: yearofpassout,
      lead_title_id: leadTitleId,
      status: "P",
      search: state.searchTerm,
    }).toString();

    const payload = {
      name: exportFileName,
      page,
      limit: 100,
      leadType,
      college_id: collegeIds,
      stream_id: streamIds,
      year_of_pass: yearofpassout,
      lead_title_id: leadTitleId,
      status: "P",
      search: state.searchTerm,
      url: queryParams,
    };

    try {
      const response = await SaveSearchData(payload);
      if (response?.status === 200) {
        ToastHot.success("Filter successfully saved.");
        setExportFileName("");
        setSeemoreDropdownFilter(false);
      } else {
        ToastHot.error("Something went wrong.");
      }
    } catch (error) {
      console.error(error);
      ToastHot.error("Failed to save filter.");
    }
  };

  return (
    <>
      <Helmet>
        <title>Track Leads</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Track Leads</h3>
          </div>
          <div className="right">
            <div className="rightInner">
              <div className="searchGroup">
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
              </div>

              <div className="dropdown">
                <button
                  className="seemore-checklist-btn1"
                  onClick={() =>
                    setSeemoreDropdownFilter(!seemoreDropdownFilter)
                  }
                >
                  <FaCaretDown />
                  <span>{seemoreDropdownFilter ? "See Less" : "See More"}</span>
                </button>

                <div
                  className={
                    seemoreDropdownFilter
                      ? "seemore-checklist-dropdown-menu show"
                      : "seemore-checklist-dropdown-menu"
                  }
                >
                  <div className="headerpart">
                    <div className="rgbox ml-0">
                      <button className="clear-btn">Filter</button>
                    </div>
                    <div className="lebox ml-auto">
                      <button
                        type="button"
                        className="close-btn"
                        onClick={() =>
                          setSeemoreDropdownFilter(!seemoreDropdownFilter)
                        }
                      >
                        <RiCloseLargeFill />
                      </button>
                    </div>
                  </div>
                  <div className="bodypart" id="filterDiv">
                    <li className="dropdown-menu-col">
                      <div className="with-left-text-label-input-box">
                        <div className="left-text-label">Imported Leads :</div>
                        <select
                          class="form-control"
                          aria-label="Default select example"
                          name="selectedImportLeadsId"
                          value={selectedImportLeadsId}
                          onChange={(e) => setSelectedImportLeadsId(e.target.value)}
                        >
                          <option selected value={""}>
                            ---Selected Leads Title---
                          </option>
                          {state.importNameList?.map((it, ind) => {
                            return (
                              <option value={it?.id} key={ind}>
                                {it?.title}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </li>
                    <li className="dropdown-menu-col">
                      <div className="with-left-text-label-input-box">
                        <div className="left-text-label">Passout Year :</div>
                        <select
                          class="form-control"
                          aria-label="Default select example"
                          name="yearofpassout"
                          value={yearofpassout}
                          onChange={(e) => setPassoutYear(e.target.value)}
                        >
                          <option selected value={""}>
                            ---Selected passout year---
                          </option>
                          {passOutYear?.map((it, ind) => {
                            return (
                              <option value={it} key={ind}>
                                {it}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </li>
                    <li className="dropdown-menu-col">
                      <div className="with-left-text-label-input-box">
                        <div className="left-text-label">College :</div>
                        <Select
                          isMulti
                          isClearable
                          options={state.CollegeList}
                          value={state.CollegeList.filter((ls) =>
                            state.selectedCollege.includes(ls.id)
                          )}
                          onChange={(selectedOption) =>
                            dispatch({
                              type: "SETDATA",
                              payload: {
                                name: "selectedCollege",
                                value:
                                  selectedOption.map((element) => element.id) ||
                                  [],
                              },
                            })
                          }
                        />
                      </div>
                    </li>
                    <li className="dropdown-menu-col">
                      <div className="with-left-text-label-input-box">
                        <div className="left-text-label">Stream :</div>
                        <Select
                          isMulti
                          isClearable
                          options={state.StreamList}
                          value={state.StreamList.filter((country) =>
                            state.selectedStream.includes(country.id)
                          )}
                          onChange={(selectedOption) =>
                            dispatch({
                              type: "SETDATA",
                              payload: {
                                name: "selectedStream",
                                value:
                                  selectedOption.map((element) => element.id) ||
                                  [],
                              },
                            })
                          }
                        />
                      </div>
                    </li>
                  </div>
                  <div className="footerpart">
                    <Form.Group className="w-100">
                      <Form.Control
                        type="text"
                        placeholder="Provide file name"
                        required
                        value={exportFileName}
                        onChange={(event) =>
                          setExportFileName(event.target.value)
                        }
                      />
                    </Form.Group>
                    <div className="multiple-button">
                      <button
                        className="themeBtn submit-btn"
                        onClick={() => {
                          getFilterWithPaginationList();
                          setSeemoreDropdownFilter(!seemoreDropdownFilter);
                        }}
                      >
                        Apply
                      </button>
                      <button
                        className="themeBtn submit-btn"
                        onClick={() => {
                          handleSaveSearch()
                        }}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
                {seemoreDropdownFilter && (
                  <div
                    className="seemore-checklist-dropdown-menu-outerlayer"
                    onClick={() =>
                      setSeemoreDropdownFilter(!seemoreDropdownFilter)
                    }
                  ></div>
                )}
              </div>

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
                      onChange={(e) => setStartDate(e.target.value)}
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
                      onChange={(e) => setEndDate(e.target.value)}
                    ></input>
                  </div>
                </div>
                <div className="colItem">
                  <button
                    className="themeBtn icon-btn"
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

        <div className="admission_thumb_row">
          {/* <div className="admission_thumb_col">
            <div className="box remove-flex-row">
              <div className="flex-row">
                <div className="left_block">
                  <p>All Leads</p>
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
                  <h4>Main</h4>
                  <div className="no">
                    {state.normalLeadCount}
                  </div>
                </div>
                <div className="indicate-col">
                  <h4>Duplicate</h4>
                  <div className="no">
                    {
                      state.duplicateLeadCount}
                  </div>
                </div>
              </div>
            </div>
          </div> */}
          {/* <div className="admission_thumb_col">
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
          </div> */}
        </div>
        <div className="common-tab-s2">
          <div className="common-tab-s2-col">
            <button
              className={
                paymentToggle == "leads"
                  ? "common-tab-s2-btn active"
                  : "common-tab-s2-btn"
              }
              onClick={() => setPaymentToggle("leads")}
            >
              Leads({state?.normalLeadCount})
            </button>
          </div>
          <div className="common-tab-s2-col">
            <button
              className={
                paymentToggle == "duplicate"
                  ? "common-tab-s2-btn active"
                  : "common-tab-s2-btn"
              }
              onClick={() => setPaymentToggle("duplicate")}
            >
              Duplicate Leads ({state?.duplicateLeadCount})
            </button>
          </div>
        </div>
        {paymentToggle == "leads" && (
          <div className="listingMain">
            <div className="page-header-s1">
              <h3>Leads</h3>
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
                    <th className="text-center">Call Taken</th>
                    <th className="text-center">Call Status</th>
                  </tr>
                </thead>
                <tbody>
                  {state.SubscriptionsList &&
                    state.SubscriptionsList.length > 0 &&
                    state.SubscriptionsList.map((listing, index) => (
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
                            to={`/user/lead-details?id=${listing?.lead_id}`}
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
                        <td data-th="Session" className="w320px">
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
                        <td data-th="Session" className="w320px">
                          {listing?.call_taken ?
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
                        <td data-th="Session" className="w320px">
                          {listing?.call_status}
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
                    Results {page !== 1 ? page * 100 - 99 : page} -{" "}
                    {state.totalItem > page * 100 ? page * 100 : state.totalItem} of{" "}
                    {state.totalItem}
                  </p>
                </div>
                <div className="right">
                  <div className="paginationNavigation">
                    <nav aria-label="Page navigation example">
                      <Stack spacing={2}>
                        <Pagination
                          count={
                            parseInt(state.totalItem % 100) === 0
                              ? parseInt(state.totalItem / 100)
                              : parseInt(state.totalItem / 100 + 1)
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
        {paymentToggle == "duplicate" && (
          <div className="listingMain">
            <div className="page-header-s1">
              <h3>Duplicate Leads</h3>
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
                    <th className="text-center">Call Taken</th>
                    <th className="text-center">Call Status</th>
                  </tr>
                </thead>
                <tbody>
                  {state.SubscriptionsList &&
                    state.SubscriptionsList.length > 0 &&
                    state.SubscriptionsList.map((listing, index) => (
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
                            to={`/user/payment-list?id=${listing?.admission_id}`}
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
                        <td data-th="Session" className="w320px">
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
                        <td data-th="Session" className="w320px">
                          {listing?.call_taken ?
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
                        <td data-th="Session" className="w320px">
                          {listing?.call_status}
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
              {state.SubscriptionsList && state.SubscriptionsList.length > 0 && (
                <div className="tablePagination">
                  <div className="left">
                    <p>
                      Results {page !== 1 ? page * 100 - 99 : page} -{" "}
                      {state.totalItem > page * 100 ? page * 100 : state.totalItem} of{" "}
                      {state.totalItem}
                    </p>
                  </div>
                  <div className="right">
                    <div className="paginationNavigation">
                      <nav aria-label="Page navigation example">
                        <Stack spacing={2}>
                          <Pagination
                            count={
                              parseInt(state.totalItem % 100) === 0
                                ? parseInt(state.totalItem / 100)
                                : parseInt(state.totalItem / 100 + 1)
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

      {/* ============== end: bottom-flating-buttons ============== */}

    </>
  );
}
