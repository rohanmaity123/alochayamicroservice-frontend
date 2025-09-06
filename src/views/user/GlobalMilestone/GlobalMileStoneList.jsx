import React, { useCallback, useEffect, useMemo, useReducer, useState, } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import Reducer from "../../../services/Reducer";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot from "react-hot-toast";
import { confirmAlert } from "react-confirm-alert";
import { DeleteB2BHandeler, DeleteProject, GetB2bList, GetCollegeList, GetProjectList, GlobalMilestonesData, } from "../../../actions/mainAction";
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import PopupState, { bindMenu, bindTrigger } from "material-ui-popup-state";
import { Button } from "react-bootstrap";
import { HiDotsVertical } from "react-icons/hi";
import { Box, Menu, MenuItem, Stack, Pagination } from "@mui/material";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import { FiArrowRight } from "react-icons/fi";
import Select from "react-select";
import { GetStafListNew } from "../../../actions/authAction";
import moment from "moment";

const initialState = {
  searchTerm: "",
  SubscriptionsList: [],
  totalItem: "",
  loading: false,
  validate: false,
};
export default function GlobalMilestoneList() {
  const today = new Date();

  const formattedDay = moment().add(7, "days").format("YYYY-MM-DD");
  const formatDate = (date) => date.toISOString().split("T")[0];
  const [state, dispatch] = useReducer(Reducer, initialState);
  const [college, setCollege] = useState("");

  const [page, setPage] = React.useState(1);
  const [collegeList, setCollegeList] = useState([]);
  const [streamList, setStreamList] = useState([]);
  const [milestoneList, setMilestoneList] = useState([]);
  const [streamId, setStreamId] = useState([]);
  const [projectManager, setProjectManager] = useState([]);
  const [minDate, setMindate] = useState("");
  const [maxDate, setMaxdate] = useState("");
  const [todayDate, setTodayDate] = useState(false);
  const [yesterdayDate, setYesterDaydate] = useState(false);
  const [nextSevenDays, setNextSevenDays] = useState(true);
  const [startDate, setStartDate] = useState(formatDate(today));
  const [endDate, setEndDate] = useState(formattedDay);
  const handleChange = (event, value) => {
    setPage(value);
  };
  const navigate = useNavigate()

  const getListFormat = (listFromApi, labelName) => {
    return listFromApi.map((data) => {
      return { id: data.id, label: data[labelName], value: data.id };
    });
  };
  const stripHtml = (html) => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || "";
  };
  const handleGetStreamList = useCallback(async () => {
    const response = await GetStafListNew({ searchTerm: "", page: 1, limit: 1000 });
    if (response && response?.data) {
      if (response?.data) {
        setStreamList(response?.data?.data);
      } else {
      }
    }
  }, []);
  useMemo(() => handleGetStreamList(), [handleGetStreamList]);

  const handleGetMilestoneList = async (today = todayDate,
    pastDays = yesterdayDate,
    next7Days = nextSevenDays) => {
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
    const project_id = projectManager?.length > 0 && projectManager?.map((data) => data.value).join(",")
    const response = await GlobalMilestonesData({
      searchTerm: "",
      page: 1,
      limit: 1000,
      project_id: project_id,
      startDate: date_start,
      endDate: date_end,
    });
    if (response && response?.data) {
      if (response?.data) {
        setMilestoneList(response?.data?.data);
      } else {
      }
    }
  }
  // useMemo(() => handleGetMilestoneList(), [handleGetMilestoneList]);
  useEffect(() => {
    getFilterwithPaginationList();
  }, []);
  useEffect(() => {
    handleGetMilestoneList();
  }, [page, state.searchTerm, projectManager, startDate, endDate]);

  const popUpForConfirmation = (index, deletedData, type) => {
    confirmAlert({
      customUI: ({ onClose }) => {
        return (
          // default-alert-popup
          // danger-alert-popup
          // success-alert-popup
          <div className="custom-ui-alert-popup default-alert-popup">
            <div className="alert-popup-headerpart">
              <h1>Are you sure?</h1>
              <div className="alert-popup-close" onClick={onClose}>
                X
              </div>
            </div>
            <div className="alert-popup-bodypart">
              <p>
                You want to {type && type === "delete" ? type : ""} this Project?
              </p>
            </div>
            <div className="alert-actions">
              <div className="alert-actions-col">
                <button onClick={onClose} className="alert--cancel-btn">
                  No
                </button>
              </div>
              <div className="alert-actions-col">
                {type && type === "delete" ? (
                  <button
                    className="alert--submit-btn"
                    onClick={() => {
                      deleteBatch(index, deletedData);
                      onClose();
                    }}
                  >
                    Yes, Delete it!
                  </button>
                ) : (
                  <></>
                )}
              </div>
            </div>
          </div>
        );
      },
    });
  };

  const getFilterwithPaginationList = async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetProjectList(10, page);

    if (response && response.status == 200) {
      if (response.data) {
        dispatch({ type: "LOAD", payload: false, });
        dispatch({ type: "SETDATA", payload: { name: "SubscriptionsList", value: response.data.data }, });
        dispatch({ type: "SETDATA", payload: { name: "totalItem", value: response?.data?.total_count }, });
        dispatch({ type: "SETDATA", payload: { name: "total_work_order_value", value: response?.data?.total_work_order_value }, });
        dispatch({ type: "SETDATA", payload: { name: "tatalPage", value: 0 } });
      } else {
        dispatch({ type: "LOAD", payload: false });
        dispatch({ type: "SETDATA", payload: { name: "SubscriptionsList", value: [] }, });
        dispatch({ type: "SETDATA", payload: { name: "totalItem", value: 0 } });
      }
    } else {
      dispatch({ type: "LOAD", payload: false });
      ToastHot.error("Something went wrong");
    }
  };
  const deleteBatch = async (index, deleteData) => {
    let delId = deleteData.id;
    const response = await DeleteProject(delId);
    if (response.status === 200) {
      ToastHot.success("Project has been successfully deleted.");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  const searchDateWise = () => {
    getFilterwithPaginationList();
  };
  return (
    <>
      <Helmet>
        <title>Milestone Lists</title>
      </Helmet>
      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Milestone Lists</h3>
            {/* <Link to="/user/all-project" className="themeBtn onlyfor-responsive">
              <i className="material-icons">add</i>Add New
            </Link> */}
          </div>
          <div className="right">
            <div className="rightInner">
              {/* <div className="filter-div w-160px">
                <Select
                  defaultValue={streamId}
                  isMulti
                  name="stream"
                  options={
                    streamList?.map((it) => ({
                      label: it?.first_name + " " + it?.last_name,
                      value: it?.id,
                    })) || []
                  }
                  className="basic-multi-select"
                  classNamePrefix="select"
                  placeholder="Assign to"
                  onChange={(item) => {
                    setStreamId(item);
                  }}
                />
              </div> */}
              <button
                className={yesterdayDate ? "themeBtn" : "themeBtnOutline"}
                onClick={() => {
                  setTodayDate(false);
                  setYesterDaydate(!yesterdayDate);
                  setNextSevenDays(false);

                  handleGetMilestoneList(false, !yesterdayDate, false);
                }}
              >
                Missed Milestones
              </button>

              <button
                className={todayDate ? "themeBtn" : "themeBtnOutline"}
                onClick={() => {
                  setTodayDate(!todayDate);
                  setYesterDaydate(false);
                  setNextSevenDays(false);
                  handleGetMilestoneList(!todayDate, false, false);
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
                  handleGetMilestoneList(false, false, !nextSevenDays);
                }}
              >
                Next 7days
              </button>

              <div className="filter-div w-160px">
                <Select
                  defaultValue={projectManager}
                  isMulti
                  name="Project"
                  value={projectManager}
                  options={
                    state.SubscriptionsList?.map((it) => ({
                      label: it?.name,
                      value: it?.id,
                    })) || []
                  }
                  className="basic-multi-select"
                  classNamePrefix="select"
                  placeholder="Project"
                  onChange={(item) => {
                    setProjectManager(item);
                  }}
                />
              </div>
              {/* <div className="filter-div w-132px">
                <select className="form-control">
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                  <option value="Closed">Closed</option>
                </select>
              </div> */}
              {/* <Link to="/user/all-project" className="themeBtn onlyfor-desktop">
                <i className="material-icons">add</i>Add New
              </Link> */}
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
              </div>
            </div>
          </div>
        </div>
        {/* <div className="admission_thumb_row">
          <div className="admission_thumb_col xs-full">
            <div className="box">
              <div className="left_block">
                <p>Total Work Order Value</p>
                <h2>
                  {state?.total_work_order_value}
                </h2>
              </div>
              <div className="right_block">
                <div className="icon_block">
                  <PaidOutlinedIcon />
                </div>
              </div>
            </div>
          </div>
        </div> */}
        <div className="listingMain">
          <div className="customTable allaccountsTable table-responsive scrollbox">
            <table className="table">
              <thead>
                <tr>
                  <th>Sl No</th>
                  <th className="">Project</th>
                  <th>Milestone</th>
                  <th className="w-192">Description</th>
                  <th className="">Deadline</th>
                  <th className="">Amount</th>
                  {/* <th className="text-center">Action</th> */}
                </tr>
              </thead>
              {state.loading && <LoadingScreen />}
              <tbody>
                {milestoneList &&
                  milestoneList?.length > 0 &&
                  milestoneList.map((listing, index) => (
                    <tr key={index}>
                      <td data-th="Sl No">{index + 1}</td>
                      <td data-th="Project">
                        <div className="tag-type-s3">
                          {listing?.project?.name}
                        </div>
                      </td>
                      <td data-th="Milestone">
                        <div className="link-with-icon">
                          <div className="link-text" onClick={() => navigate("/user/project-details?id=" + listing?.project?.id, { state: { details: listing?.project?.id } })}>
                            {listing?.note_master?.title}
                          </div>
                          <div className="icon">
                            <FiArrowRight />
                          </div>
                        </div>
                      </td>
                      <td data-th="Description">
                        {stripHtml(listing?.description)}
                      </td>

                      <td data-th="Deadline">
                        <div className="tag-type-s3">
                          {listing?.deadline}
                        </div>
                      </td>
                      <td data-th="Deadline">
                        <div className="tag-type-s3">
                          ₹ {listing?.amount}
                        </div>
                      </td>
                      {/* <td data-th="Action" className="actionTd w60px">
                        <PopupState variant="popover" popupId="demo-popup-menu">
                          {
                            (popupState) => (
                              <div className="more-dropdown">
                                <Button type="button" className="icon-btn"  {...bindTrigger(popupState)}>
                                  <span className="icon">
                                    <HiDotsVertical />
                                  </span>
                                </Button>
                                <Menu {...bindMenu(popupState)} className="theme-menu-dropdown-s1" anchorOrigin={{ vertical: "bottom", horizontal: "right", }} transformOrigin={{ vertical: "top", horizontal: "right", }}>
                                  <MenuItem onClick={() => navigate("/user/update-project?id=" + listing?.id, { state: { details: listing.id } })}>
                                    <Box className="text-container">Edit</Box>
                                  </MenuItem>
                                  <MenuItem onClick={() => {
                                    popUpForConfirmation(index, listing, "delete");
                                    popupState.close();
                                  }}>
                                    <Box className="text-container">Delete</Box>
                                  </MenuItem>
                                  <MenuItem onClick={() => navigate("/user/project-details?id=" + listing?.id, { state: { details: listing.id } })}>
                                    <Box className="text-container">Details</Box>
                                  </MenuItem>
                                </Menu>
                              </div>
                            )
                          }
                        </PopupState>
                      </td> */}
                    </tr>
                  ))}
              </tbody>
            </table>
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
      </div>
    </>
  );
}
