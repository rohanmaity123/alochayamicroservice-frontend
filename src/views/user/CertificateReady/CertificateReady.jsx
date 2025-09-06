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
import { DownloadOutlined } from "@mui/icons-material";
import AddUpdateCvModal from "../../../components/Modals/AddUpdateCvModal";
import { MdDelete } from "react-icons/md";
import { CompletePrint, CompleteSession, DeleteCv, DeleteStaf, RemoveCertificate, VerifyIdCard } from "../../../actions/authAction";
import { RiCloseLargeFill } from "react-icons/ri";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { HiDotsVertical, HiOutlineCheck } from "react-icons/hi";
import Slider from "react-slick";
import {

  GetBatchList,
  GetBatchListForCampusready,
  GetCampusReadyList,
} from "../../../actions/mainAction";

import { FaRegCheckCircle } from "react-icons/fa";

import moment from "moment";
import { IoCloseCircleOutline } from "react-icons/io5";
import { VscSaveAs } from "react-icons/vsc";
import AddUpdateCertificateModal from "../../../components/Modals/AddUpdateCertificateModal";
import { CiCircleCheck } from "react-icons/ci";
import Loader from "../../../utils/Loader";
import { AiOutlineClose } from "react-icons/ai";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  TotalAmountOfBatch: "",
  TotalPendingOfBatch: "",
  TotalPaidOfBatch: "",
  certificate_not_ready_count: "",
  certificate_ready_count: "",
  loading: false,
  validate: false,
  assignedToMe: false,
};
const url = import.meta.env.VITE_API_URL;

export default function CertificateReady() {
  const navigator = useNavigate();
  const today = new Date();

  // Add one month to today's date
  const oneMonthLater = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    today.getDate()
  );

  // Format the date using moment.js
  const { TOGGLE_ADD_UPDATE_CERTIFICATE_MODAL, toggleForModal } = useGlobalStore();
  var tabSettings = {
    dots: false,
    infinite: false,
    variableWidth: true
  };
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
  const [selectedBatchId, setSelectedBatchId] = useState(null)
  const [editId, setEditId] = useState("")
  const [verifyModal, setVerifyModal] = useState(false);
  const [verifyloader, setVerifyLoader] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [batchStatus, setBatchStatus] = useState('in_progress');
  const [certificateView, setcertificateView] = useState(null)

  const handleChange = (event, value) => {
    setPage(value);
  };
  const handleOpenModal = (listing) => {
    setEditId(listing?.id)
    toggleForModal('TOGGLE_ADD_UPDATE_CERTIFICATE_MODAL')
  }
  useEffect(() => {
    getBatchIdList()
  }, [batchStatus])
  const getBatchIdList = async () => {
    const response = await GetBatchListForCampusready('Certificate', batchStatus);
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
      type: 'Certificate',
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
          payload: { name: "certificate_ready_count", value: response.data?.certificate_ready_count },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "certificate_not_ready_count", value: response.data.certificate_not_ready_count },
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
  const handleChangeForFilter = (e) => {
    dispatch({ type: "ONCHANGE_CHECKBOX", payload: e });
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
                this Certificate?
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
  const popUpForConfirmationStatusChange = (index, statusData, type) => {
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
                {type}
                this Id Card?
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
                    completPrint(statusData);
                    onClose();
                  }}
                >
                  Yes
                </button>
              </div>
            </div>
          </div>
        );
      },
    });
  };
  const deleteContact = async (index, deletedData) => {
    const response = await RemoveCertificate({
      "id": deletedData?.id
    });
    if (response && response.status === 200) {
      ToastHot.success("Certificate has been successfully deleted.");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  const completPrint = async (completedata) => {
    const response = await CompletePrint({
      "admission_id": completedata?.id,
      type: 'certificate',

    });
    if (response && response.status === 200) {
      ToastHot.success("Completed successfully !!");
      getFilterwithPaginationList();
      getBatchIdList()
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  const completeSession = async (completedata) => {
    const response = await CompleteSession({
      "id": completedata?.id,
      type: 'certificate',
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
  const verifyIdCard = async (completedata) => {
    setVerifyLoader(true);
    const response = await VerifyIdCard({
      "admission_id": completedata?.admission_id,
      type: 'certificate'
    });
    if (response && response.status === 200) {
      ToastHot.success("Completed successfully !!");
      getFilterwithPaginationList();
      setVerifyLoader(false);
      setVerifyModal(false);
    } else {
      ToastHot.error("Something went wrong");
      setVerifyLoader(false);
    }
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
  return (
    <>
      <Helmet>
        <title>Students for Certificate</title>
      </Helmet>
      {TOGGLE_ADD_UPDATE_CERTIFICATE_MODAL && <AddUpdateCertificateModal editId={editId} callbackfunc={() => getFilterwithPaginationList()} />}

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Students for Certificate</h3>
            <div className="left-actions flex-auto onlyfor-responsive">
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
                  <p>Total Certificate Ready</p>
                </div>
                <div className="right_block">{state.certificate_ready_count}</div>
              </div>
            </div>
            <div className="admission_thumb_col">
              <div className="box">
                <div className="left_block">
                  <p>Total Certificate not Ready</p>
                </div>
                <div className="right_block">{state?.certificate_not_ready_count}</div>
              </div>
            </div>

          </div>

          <div className="customTable allaccountsTable table-responsive scrollbox" >
            <table className="table">
              <thead>
                <tr>
                  <th>Sl No</th>
                  <th>
                    Name
                  </th>
                  <th>
                    Certificate
                  </th>
                  <th>
                    Email
                  </th>
                  <th
                  >
                    Phone Number
                  </th>
                  <th>Stream</th>
                  <th>College</th>
                  <th>Year of Passout</th>
                  <th>Verified</th>
                  <th>Print Completed</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {state.SubscriptionsList &&
                  state.SubscriptionsList.length > 0 &&
                  state.SubscriptionsList.map((listing, index) => (
                    <tr className={listing?.certificate_verified ? "yes-tr" : "no-tr"} key={index}>
                      <td
                        data-th="Sl No"
                        className="prewrap-text"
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

                        <div className="td-cv-text-with-action">
                          <ul>
                            {
                              listing?.student_certificates?.length > 0 &&
                              listing?.student_certificates?.map((it, ind) => {
                                return (
                                  <li key={ind}>
                                    <div className="cv-text">
                                      {it?.certificate_master?.title}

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
                                      }} arrow title={"Download Certificate"} >
                                        <Link
                                          className="themeBtn icon-btn"
                                          to={it?.file_url}
                                          target="_blank"
                                        >
                                          <DownloadOutlined />
                                        </Link>
                                      </Tooltip>
                                      {
                                        !listing?.certificate_verified &&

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
                                        }} arrow title={"Delete Certificate"} >
                                          <button className="themeBtn icon-btn" onClick={() => popUpForConfirmation(index, it, 'delete')}>
                                            <div className="icon">
                                              <MdDelete />
                                            </div>
                                          </button>
                                        </Tooltip>}

                                    </div>
                                  </li>
                                )
                              })
                            }
                          </ul>
                        </div>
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
                        }} arrow title={"Upload Certificate"} >
                          <button className="themeBtn nowrap"
                            onClick={() => handleOpenModal(listing)}
                          >
                            Upload Certificate
                          </button>
                        </Tooltip>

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
                      <td data-th="Stream">
                        {listing?.stream?.name}
                      </td>
                      <td data-th="College">
                        {listing?.college?.short_name}
                      </td>

                      <td data-th="Year Of Passout">
                        {listing?.passout_year}
                      </td>
                      <td data-th="Verified" className="w320px">

                        {listing?.certificate_verified ? <div className="icon">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            xmlnsXlink="http://www.w3.org/1999/xlink"
                            version="1.1"
                            width={35}
                            height={35}
                            x={0}
                            y={0}
                            viewBox="0 0 24 24"
                            style={{ enableBackground: "new 0 0 512 512" }}
                            xmlSpace="preserve"
                            className=""
                          >
                            <g>
                              <path
                                d="m21.6 10.7-1.4-1.6c-.3-.3-.5-.9-.5-1.3V6.2c0-1.1-.9-1.9-1.9-1.9h-1.7c-.4 0-1-.2-1.3-.5l-1.6-1.4c-.7-.6-1.8-.6-2.5 0L9.2 3.8c-.3.3-.9.5-1.3.5H6.2c-1.1 0-1.9.9-1.9 1.9v1.7c0 .4-.2 1-.5 1.3l-1.3 1.6c-.6.7-.6 1.8 0 2.5l1.3 1.6c.3.3.5.9.5 1.3v1.7c0 1.1.9 1.9 1.9 1.9h1.7c.4 0 1 .2 1.3.5l1.6 1.4c.7.6 1.8.6 2.5 0l1.6-1.4c.3-.3.9-.5 1.3-.5h1.7c1.1 0 1.9-.9 1.9-1.9v-1.7c0-.4.2-1 .5-1.3l1.4-1.6c.5-.7.5-1.9-.1-2.6zm-5.4-.6-4.8 4.8c-.1.1-.3.2-.5.2s-.4-.1-.5-.2L8 12.5c-.3-.3-.3-.8 0-1.1s.8-.3 1.1 0l1.9 1.9L15.1 9c.3-.3.8-.3 1.1 0s.3.8 0 1.1z"
                                fill="#00d500"
                                opacity={1}
                                data-original="#000000"
                              />
                            </g>
                          </svg>
                        </div> : <div className="icon">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            xmlnsXlink="http://www.w3.org/1999/xlink"
                            version="1.1"
                            width={35}
                            height={35}
                            x={0}
                            y={0}
                            viewBox="0 0 24 24"
                            style={{ enableBackground: "new 0 0 512 512" }}
                            xmlSpace="preserve"
                            className=""
                          >
                            <g>
                              <path
                                d="m21.6 10.7-1.4-1.6c-.3-.3-.5-.9-.5-1.3V6.2c0-1.1-.9-1.9-1.9-1.9h-1.7c-.4 0-1-.2-1.3-.5l-1.6-1.4c-.7-.6-1.8-.6-2.5 0L9.2 3.8c-.3.3-.9.5-1.3.5H6.2c-1.1 0-1.9.9-1.9 1.9v1.7c0 .4-.2 1-.5 1.3l-1.3 1.6c-.6.7-.6 1.8 0 2.5l1.3 1.6c.3.3.5.9.5 1.3v1.7c0 1.1.9 1.9 1.9 1.9h1.7c.4 0 1 .2 1.3.5l1.6 1.4c.7.6 1.8.6 2.5 0l1.6-1.4c.3-.3.9-.5 1.3-.5h1.7c1.1 0 1.9-.9 1.9-1.9v-1.7c0-.4.2-1 .5-1.3l1.4-1.6c.5-.7.5-1.9-.1-2.6zm-5.4-.6-4.8 4.8c-.1.1-.3.2-.5.2s-.4-.1-.5-.2L8 12.5c-.3-.3-.3-.8 0-1.1s.8-.3 1.1 0l1.9 1.9L15.1 9c.3-.3.8-.3 1.1 0s.3.8 0 1.1z"
                                fill="grey"
                                opacity={1}
                                data-original="#000000"
                              />
                            </g>
                          </svg>
                        </div>}
                      </td>
                      <td data-th="Print Completed" className="w320px">
                        {
                          listing?.certificate_received ?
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
                      <td data-th="Action" className="w60px">
                        <div className="td-btns">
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
                                  {!listing?.certificate_verified &&
                                    <MenuItem
                                      onClick={() => {

                                        setPreviewImage({
                                          certificates: listing?.student_certificates,
                                          originalImage: "https://api.euphoriagenx.in/storage/student_image/thumbnail/" +
                                            listing?.student_thumbnail,
                                          admission_id: listing?.id
                                        });
                                        setVerifyModal(true);
                                        setcertificateView(listing?.student_certificates?.length > 0 ? listing?.student_certificates[0] : null)
                                      }}
                                    >
                                      <div className="icon-container">
                                        <MdOutlineRemoveRedEye color="var(--primary-color)" />
                                      </div>
                                      <Box className="text-container">
                                        Verify Certificate
                                      </Box>
                                    </MenuItem>
                                  }
                                  {
                                    listing?.student_certificates?.length > 0 && !listing.certificate_received && listing?.certificate_verified &&
                                    // <MenuItem
                                    //   onClick={() => {
                                    //     popupState.close();
                                    //     popUpForConfirmationStatusChange(index, listing, 'remove print ')
                                    //   }}
                                    // >
                                    //   <Box className="icon-container"><CiEdit color="red" /></Box>
                                    //   <Box className="text-container">
                                    //     Cancel Print
                                    //   </Box>{" "}
                                    // </MenuItem> :
                                    <MenuItem
                                      onClick={() => {
                                        popupState.close();
                                        popUpForConfirmationStatusChange(index, listing, 'complete Print ')
                                      }}
                                    >
                                      <Box className="icon-container"><HiOutlineCheck color="green" /></Box>
                                      <Box className="text-container">
                                        Mark as print Completed
                                      </Box>{" "}
                                    </MenuItem>}
                                </Menu>
                              </div>
                            )}
                          </PopupState>

                        </div>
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
      <Dialog
        open={verifyModal}
        onClose={() => setVerifyModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="updateRefNumber-modal"
      >
        <DialogTitle id="alert-dialog-title">
          Verify Certificate
        </DialogTitle>
        <DialogContent>
          {/* <div className="update-ref-number-preview-wrapper"> */}
          <div className="certificate-main">
            <div className="certificate-lists">
              <div className="certificate-col">
                <div className="certificate-box">
                  <div className="certificate-type px-0">
                    <div className="theme-tab-s1 mb-0">
                      {
                        previewImage?.certificates?.length > 0
                        && previewImage?.certificates?.map((it, ind) => {
                          return (
                            <button type="button"
                              className={`theme-tab-s1-btn ${it?.id == certificateView?.id ? 'active' : ''}`}
                              onClick={() => setcertificateView(it)}
                              key={ind}>{it?.certificate_master?.title}</button>

                          )
                        })
                      }
                    </div>
                    {
                      previewImage?.certificates?.length > 0 &&

                      <button
                        type="button"
                        className="csutom-light-blue download-btn"
                        onClick={() => {
                          if (certificateView?.file_url) {
                            window.open(certificateView.file_url, '_blank');
                          }
                        }}
                      >
                        Download
                        <i
                          className="fa fa-cloud-download"
                          aria-hidden="true"
                        />
                      </button>
                    }
                  </div>
                  <div className="certificate-image px-0"><img src={certificateView?.file_url} alt="" /></div>
                </div>
              </div>
            </div>
            {/* </div> */}
            {/* <div className="image-container">
              <label>Student Image</label>
              <div className="img-box">
                <img src={previewImage?.originalImage} />
              </div>
            </div>
            <div className="text-container">
              <div className="row">
                <div className="image-container">
                  <label>Certificates</label>
                  <ul>
                    {
                      previewImage?.certificates?.length > 0 &&
                      previewImage?.certificates?.map((it, ind) => {
                        return (
                          <li key={ind}>
                            <div className="cv-text">
                              {it?.certificate_master?.title}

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
                              }} arrow title={"Download Certificate"} >
                                <Link
                                  className="themeBtn icon-btn"
                                  to={it?.file_url}
                                  target="_blank"
                                >
                                  <DownloadOutlined />
                                </Link>
                              </Tooltip>
                            </div>
                          </li>
                        )
                      })
                    }
                  </ul>
                </div>

              </div>
            </div> */}
          </div>

        </DialogContent>
        <DialogActions>
          <button
            className="themeBtnOutline"
            onClick={() => setVerifyModal(false)}
          >
            Close
          </button>
          <button className="themeBtn" autoFocus onClick={() => verifyIdCard(previewImage)} disabled={verifyloader}>
            {verifyloader ? (
              <Loader
                loaderWidth={"30px"}
                loaderHeight={"30px"}
                position={"relative"}
              />
            ) : (
              "Verify"
            )}
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
}
