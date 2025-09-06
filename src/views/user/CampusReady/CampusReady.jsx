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
import { Box, Button, debounce, Tooltip } from "@mui/material";
import { FiArrowRight } from "react-icons/fi";
import { LuCalendarFold } from "react-icons/lu";
import { GrClose } from "react-icons/gr";
import Slider from "react-slick";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import { HiDotsVertical, HiOutlineCheck } from "react-icons/hi";
import {

  GetBatchList,
  GetBatchListForCampusready,
  GetCampusReadyList,
} from "../../../actions/mainAction";

import { FaRegCheckCircle } from "react-icons/fa";

import moment from "moment";
import { IoCloseCircleOutline } from "react-icons/io5";
import { VscSaveAs } from "react-icons/vsc";
import { DownloadOutlined } from "@mui/icons-material";
import AddUpdateCvModal from "../../../components/Modals/AddUpdateCvModal";
import { MdDelete } from "react-icons/md";
import { CompleteSession, DeleteCv, DeleteStaf } from "../../../actions/authAction";
import { RiCloseLargeFill } from "react-icons/ri";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  TotalAmountOfBatch: "",
  TotalPendingOfBatch: "",
  TotalPaidOfBatch: "",
  campus_not_ready_count: "",
  campus_ready_count: "",
  loading: false,
  validate: false,
  assignedToMe: false,
};
const url = import.meta.env.VITE_API_URL;

export default function CampusReady() {
  const navigator = useNavigate();
  const today = new Date();

  // Add one month to today's date
  const oneMonthLater = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    today.getDate()
  );
  const { TOGGLE_ADD_UPDATE_CV_MODAL, toggleForModal } = useGlobalStore();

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
  const [batchId, setBatchIdList] = useState([])
  const [editId, setEditId] = useState("")
  const [selectedBatchId, setSelectedBatchId] = useState(null)
  const [batchStatus, setBatchStatus] = useState('in_progress');

  const handleChange = (event, value) => {
    setPage(value);
  };

  const handleOpenModal = (listing) => {
    setEditId(listing?.id)
    toggleForModal('TOGGLE_ADD_UPDATE_CV_MODAL')
  }
  useEffect(() => {
    getBatchIdList()
  }, [batchStatus])
  const getBatchIdList = async () => {
    const response = await GetBatchListForCampusready('campus', batchStatus);
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        setBatchIdList(response.data.data);
        setSelectedBatchId(response.data.data[0])
      }
    } else {
      console.log("error");
    }
  };

  useEffect(() => {
    if (selectedBatchId) {
      selectedBatchId && getFilterwithPaginationList();

    }
  }, [page, selectedBatchId, state.searchTerm, batchStatus]);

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
    const response = await GetCampusReadyList({
      // startDate: date_start,
      // endDate: date_end,
      batch_id: selectedBatchId?.id,
      page: page,
      limit: 10000,
      type: 'campus',
      searchTerm: state.searchTerm,
      batch_status: batchStatus,
      // for_me_only: state.assignedToMe,
    });

    if (response.status === 200) {
      // setIsError(true)
      if (response?.data.status == 200) {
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
          payload: { name: "totalItem", value: response.data.total_count },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "campus_ready_count", value: response.data.campus_ready_count },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "campus_not_ready_count", value: response.data.campus_not_ready_count },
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
  const popUpForCompleteBatch = () => {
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
                <RiCloseLargeFill />
              </div>
            </div>
            <div className="alert-popup-bodypart">
              <p>
                You want to {batchStatus == "completed" ? 'Undo Complete' : 'Complete'} this batch ?
              </p>
            </div>
            <div className="alert-actions">
              <div className="alert-actions-col">
                <button onClick={onClose} className="alert--cancel-btn">
                  No
                </button>
              </div>
              <div className="alert-actions-col">

                <button
                  className="alert--submit-btn"
                  onClick={() => {
                    completeSession(selectedBatchId);
                    onClose();
                  }}
                >
                  Yes, Confirm it!
                </button>

              </div>
            </div>
          </div>
        );
      },
    });
  };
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
                <RiCloseLargeFill />
              </div>
            </div>
            <div className="alert-popup-bodypart">
              <p>
                You want to{" "}
                {type && type === "delete"
                  ? type
                  : deletedData.status && deletedData.status === "A"
                    ? "Inactive"
                    : "Active"}{" "}
                this Cv?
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
                      deleteContact(index, deletedData);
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
  const deleteContact = async (index, deletedData) => {
    const response = await DeleteCv({
      "admission_id": deletedData?.id,
      type: 'campus'
    });
    if (response && response.status === 200) {
      ToastHot.success("Cv has been successfully deleted.");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  const completeSession = async (completedata) => {
    const response = await CompleteSession({
      "id": completedata?.id,
      type: 'campus',
      batch_status: batchStatus == "completed" ? "in_progress" : "completed"
    });
    if (response && response.status === 200) {
      ToastHot.success("Completed successfully !!");
      getFilterwithPaginationList();
      getBatchIdList()
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  const handleChangeForFilter = (e) => {
    dispatch({ type: "ONCHANGE_CHECKBOX", payload: e });
  };
  const handleChangeSearch = (e) => {
    console.log(e);
    const { value } = e.target;
    dispatch({
      type: "SETDATA",
      payload: { name: "searchTerm", value: decodeURI(value) },
    });
  };
  const optimizedVersion = React.useCallback(debounce(handleChangeSearch), []);
  var tabSettings = {
    dots: false,
    infinite: false,
    variableWidth: true
  };
  return (
    <>
      <Helmet>
        <title>Students for Placement</title>
      </Helmet>
      {TOGGLE_ADD_UPDATE_CV_MODAL && <AddUpdateCvModal type={"campus"} editId={editId} callbackfunc={() => getFilterwithPaginationList()} />}
      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Students for Placement</h3>
            <div className="left-actions onlyfor-responsive flex-auto">
              <div className="theme-tab-s1 mb-0">
                <button type="button"
                  className={`theme-tab-s1-btn ${batchStatus === 'in_progress' ? 'active' : ''}`}
                  onClick={() => setBatchStatus('in_progress')}>Active</button>
                <button type="button"
                  className={`theme-tab-s1-btn ${batchStatus === 'completed' ? 'active' : ''}`}
                  onClick={() => setBatchStatus('completed')}>Completed</button>
              </div>

              <div className="searchGroup ml-auto">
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
            </div>
          </div>
          <div className="right onlyfor-desktop">
            <div className="rightInner">
              <div className="theme-tab-s1 mb-0">
                <button type="button"
                  className={`theme-tab-s1-btn ${batchStatus === 'in_progress' ? 'active' : ''}`}
                  onClick={() => setBatchStatus('in_progress')}>Active</button>
                <button type="button"
                  className={`theme-tab-s1-btn ${batchStatus === 'completed' ? 'active' : ''}`}
                  onClick={() => setBatchStatus('completed')}>Completed</button>
              </div>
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
            </div>
          </div>
        </div>
        <div className="listingMain">
          {state.loading && <LoadingScreen />}
          <div className="two-tab-space-between">
            <div className="theme-tab-s1">
              <Slider {...tabSettings} className="slick-slider-for-tab">
                {batchId &&
                  batchId.length > 0 &&
                  batchId.map((it, ind) => (
                    <button type="button"
                      className={`theme-tab-s1-btn ${selectedBatchId?.batch_id == it?.batch_id ? 'active' : ''}`}
                      key={ind}
                      onClick={() => setSelectedBatchId(it)}
                    >{it?.batch_id}</button>
                  )
                  )}
              </Slider>
            </div>
            <div className="theme-tab-s1">
              {/* {
                batchId?.length > 0 &&

                <button type="button"
                  style={{ backgroundColor: 'green' }}
                  className={`theme-tab-s1-btn active`}
                  onClick={() => popUpForCompleteBatch()}
                >{batchStatus == "completed" ? 'Undo Complete' : 'Complete'}</button>
              } */}

              {batchId?.length > 0 &&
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
                        <MenuItem className="cursor-pointer" onClick={() => popUpForCompleteBatch()}>
                          <Box className="text-container">
                            {batchStatus == "completed" ? 'Undo Complete' : 'Complete'}
                          </Box>
                        </MenuItem>
                      </Menu>
                    </div>
                  )}
                </PopupState>
              }
            </div>
          </div>
          <div className="admission_thumb_row">
            <div className="admission_thumb_col">
              <div className="box">
                <div className="left_block">
                  <p>Total Students</p>
                </div>
                <div className="right_block">{state.totalItem}</div>
              </div>
            </div>
            <div className="admission_thumb_col">
              <div className="box">
                <div className="left_block">
                  <p>Cv Available</p>
                </div>
                <div className="right_block">{state?.campus_ready_count}</div>
              </div>
            </div>
            <div className="admission_thumb_col">
              <div className="box">
                <div className="left_block">
                  <p>Cv not Available</p>
                </div>
                <div className="right_block">{state?.campus_not_ready_count}</div>
              </div>
            </div>

          </div>
          <div className="customTable allaccountsTable table-responsive scrollbox" >
            <table className="table">
              <thead>
                <tr>
                  <th>Sl No</th>
                  <th className="wf180px">
                    Name
                  </th>
                  <th >
                    Cv
                  </th>
                  <th
                  >
                    Email
                  </th>
                  <th className="wf180px"
                  >
                    Phone Number
                  </th>

                  <th>Stream</th>
                  <th>College</th>
                  <th>Year of Passout</th>


                </tr>
              </thead>
              <tbody>
                {state.SubscriptionsList &&
                  state.SubscriptionsList.length > 0 &&
                  state.SubscriptionsList.map((listing, index) => (
                    <tr className={listing?.is_admission_taken ? "yes-tr" : "no-tr"} key={index}>
                      <td
                        data-th="Sl No"
                        className="w80px sticky position-left-0 prewrap-text"
                      >
                        {index + 1}
                      </td>
                      <td
                        data-th="Name"
                      >
                        <Link
                          className="link-with-icon"
                          to={`/user/payment-list?id=${listing.id}`}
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
                        data-th="Phone Number"
                      >
                        {listing?.cv ?
                          <div className="td-cv-text-with-action">
                            <div className="cv-text">Cv Available
                              {/* {listing?.file} */}
                            </div>
                            <div className="actions">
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
                              }} arrow title={"Download Cv"} >
                                <Link
                                  className="themeBtn icon-btn"
                                  to={
                                    "https://api.euphoriagenx.in/storage/student_cv/" +
                                    listing?.cv
                                  }
                                  target="_blank"
                                >
                                  <DownloadOutlined />
                                </Link>
                              </Tooltip>

                              <Tooltip componentsProps={{
                                tooltip: {
                                  sx: {
                                    lineHeight: "20px",
                                    fontSize: "13px",
                                    bgcolor: 'red',
                                    '& .MuiTooltip-arrow': {
                                      color: 'red',
                                    },
                                  },
                                },
                              }} arrow title={"Delete CV"} >
                                <button className="themeBtn icon-btn" onClick={() => popUpForConfirmation(index, listing, 'delete')}>
                                  <div className="icon">
                                    <MdDelete />
                                  </div>
                                </button>
                              </Tooltip>

                            </div>
                          </div>
                          : <Tooltip componentsProps={{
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
                          }} arrow title={"Upload Cv"} >
                            <button className="themeBtn nowrap"
                              onClick={() => handleOpenModal(listing)}
                            >
                              Upload Cv
                            </button>
                          </Tooltip>
                        }


                      </td>
                      <td
                        data-th="Email"
                      >
                        {listing?.email}
                      </td>
                      <td
                        data-th="Phone Number"
                      >
                        {listing?.phone}
                      </td>
                      <td data-th="Stream" className="w320px">
                        {listing?.stream?.name}
                      </td>
                      <td data-th="College" className="w320px">
                        {listing?.college?.short_name}
                      </td>

                      <td data-th="Year Of Passout" className="w320px">
                        {listing?.passout_year}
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
