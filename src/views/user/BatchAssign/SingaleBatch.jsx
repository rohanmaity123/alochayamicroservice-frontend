import React, { useState, useEffect, useReducer, useRef } from "react";
import { Helmet } from "react-helmet";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import useGlobalStore from "../../../hooks/useGlobalStore";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot from "react-hot-toast";
import { confirmAlert } from "react-confirm-alert"; // Import
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import Reducer from "../../../services/Reducer";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import { HiDotsVertical } from "react-icons/hi";
import DialogTitle from "@mui/material/DialogTitle";
import { Button, Box, Avatar } from "@mui/material";
import { FiArrowRight } from "react-icons/fi";
import { GrClose } from "react-icons/gr";
import { FaRegCheckCircle } from "react-icons/fa";
import { GetSingaleBatchInfo, DeleteBatchHandler, AddPayment, ExportBatchDetails, CampusReadyStudent, CampusNotReadyStudent, GetCollegeNoteList, GetBatchNoteList, } from "../../../actions/mainAction";
import Loader from "../../../utils/Loader";
import { handelError } from "../../../helpers/common";
import { paymentFormValidate } from "../../../validation/admitionFormValidate";
import { ZodError } from "zod";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import BeenhereOutlinedIcon from "@mui/icons-material/BeenhereOutlined";
import ReportGmailerrorredOutlinedIcon from "@mui/icons-material/ReportGmailerrorredOutlined";
import moment from "moment";
import AddNoteModal from "../../../components/Modals/AddNoteModal";
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline';
import { useSelector } from "react-redux";


import { RiStickyNoteAddLine } from "react-icons/ri";
import { HiOutlineCheck } from "react-icons/hi2";
import { MdOutlineAssignmentReturned } from "react-icons/md";
import { AiOutlineClose } from "react-icons/ai";
import { RxFilePlus } from "react-icons/rx";
import { TbPencilPlus } from "react-icons/tb";
import { MdAssignmentAdd } from "react-icons/md";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { CiEdit } from "react-icons/ci";
import { MdDeleteOutline } from "react-icons/md";

const initState = {
  batchName: "",
  searchTerm: "",
  SubscriptionsList: "",
  StudentOfBatch: "",
  TotalAmountOfBatch: "",
  TotalPendingOfBatch: "",
  TotalPaidOfBatch: "",
  loading: false,
  validate: false,
};

export default function BatchIdList() {
  const { user } = useSelector((state) => state.user);
  const [state, dispatch] = useReducer(Reducer, initState);
  const location = useLocation();
  const navigator = useNavigate();
  const [searchParams] = useSearchParams()
  const imageRef = useRef();
  const dataRecived = location.state;
  console.log("data cheacked", dataRecived);
  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
  const [open, setOpen] = React.useState(false);
  const [admissionData, setAdmissionData] = useState({});
  const [paymentloader, setPaymentLoader] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [image, setImage] = useState(null);
  const [paymentToggle, setPaymentToggle] = useState("students");
  const [VarityOfNotes, setNoteVarity] = useState([])
  const [formData, setFormData] = useState({
    paymentMode: "",
    paymentModeErr: false,
    paymentModeErrMsg: "",
    paymentAmount: "",
    paymentAmountErr: false,
    paymentAmountErrMsg: "",
    paymentDate: moment().format("YYYY-MM-DD") || "",
    paymentDateErr: false,
    paymentDateErrMsg: "",
    paymentRefNumber: "",
    paymentRefNumberErr: false,
    paymentRefNumberErrMsg: "",
  });
  const [bottomFlatingButtons, setBottomFlatingButtons] = useState(false);
  const { TOGGLE_ADD_NOTE_MODAL, toggleForModal } = useGlobalStore();
  const openCloseAddNoteModal = (data) => {
    setAdmissionData(data);
    toggleForModal('TOGGLE_ADD_NOTE_MODAL')
  };
  const handleNoteModalOpen = () => {
    toggleForModal('TOGGLE_ADD_NOTE_MODAL')
  }
  const handelChangeInput = (_event) => {
    setFormData((_prevState) => ({
      ..._prevState,
      [_event.target.name]: _event.target.value,
      [`${_event.target.name}Err`]: false,
      [`${_event.target.name}ErrMsg`]: "",
    }));
  };
  const handleChange = (event, value) => {
    setPage(value);
  };
  const hasPermissionFor = (moduleName) => {
    return user?.permissions?.some(
      (item) => item.id === moduleName && item.permission === "Yes"
    );
  };
  const handleClickOpen = (data) => {
    setOpen(true);
    setAdmissionData(data);
  };
  const handleClose = () => {
    setOpen(false);
    setAdmissionData({});
  };
  const makePaymentHandler = async () => {
    if (
      formData.paymentAmount >
      Number(admissionData?.total_fees - admissionData?.total_paid)
    ) {
      return ToastHot.error("Payble amount is greater then pending amount");
    }
    try {
      paymentFormValidate.parse(formData);
    } catch (error) {
      if (error instanceof ZodError) {
        handelError(error, setFormData);
      }
      return;
    }
    setPaymentLoader(true);
    let newData = new FormData();
    newData.append("admission_id", admissionData?.id);
    newData.append("payment", formData.paymentAmount);
    newData.append("payment_date", formData?.paymentDate);
    newData.append("payment_type", formData.paymentMode);
    newData.append("ref_id", formData.paymentRefNumber);
    newData.append("payment_slip", image);
    console.log(newData)
    const response = await AddPayment(newData);
    if (response && response.status === 200) {
      ToastHot.success("Payment successfull");
      imageRef.current.value = null;
      setPreviewImage(null);
      getFilterwithPaginationList();
      setPaymentLoader(false);
      setFormData({
        paymentMode: "",
        paymentModeErr: false,
        paymentModeErrMsg: "",
        paymentAmount: "",
        paymentAmountErr: false,
        paymentAmountErrMsg: "",
        paymentDate: moment().format("YYYY-MM-DD") || "",
        paymentDateErr: false,
        paymentDateErrMsg: "",
        paymentRefNumber: "",
        batch_type: "",
        paymentRefNumberErr: false,
        paymentRefNumberErrMsg: "",
      });
      handleClose();
    } else {
      ToastHot.error("Something went wrong");
      setPaymentLoader(false);
    }
  };

  useEffect(() => {
    getFilterwithPaginationList();
  }, [page, state.searchTerm]);
  useEffect(() => {
    getNoteList()
  }, [])
  const getNoteList = async () => {
    const response = await GetBatchNoteList({ batch_id: searchParams.get('id') });
    if (response && response.data) {
      if (response.data.status === 200) {
        setNoteVarity(response?.data?.data);
      }
    } else {
      console.log("error");
    }
  };
  const getFilterwithPaginationList = async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetSingaleBatchInfo(searchParams.get('id'), state.searchTerm);
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "SubscriptionsList",
            value: response.data.data.admissions,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "StudentOfBatch",
            value: response?.data?.data?.student_count,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "TotalAmountOfBatch",
            value: response?.data?.data?.student_total_amount,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "TotalPendingOfBatch",
            value: response?.data?.data?.student_pending_payment,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "TotalPaidOfBatch",
            value: response?.data?.data?.student_total_paid,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "batchName",
            value: response?.data?.data?.batch_id,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "batch_type",
            value: response?.data?.data?.batch_type,
          },
        });
      } else {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "SubscriptionsList", value: [] },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "StudentOfBatch", value: 0 },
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
        dispatch({ type: "SETDATA", payload: { name: "batchName", value: '', }, });
      }
    } else {
      dispatch({ type: "LOAD", payload: false });
      ToastHot.error("Something went wrong");
      // toast.error("Something went wrong");
    }
  };
  const popUpForConfirmation = (index, deletedData, type) => {

    confirmAlert({
      customUI: ({ onClose }) => {
        return (
          <div className="custom-ui-alert-popup default-alert-popup">
            <div className="alert-popup-headerpart">
              <h1>Are you sure?</h1>
              <div className="alert-popup-close" onClick={onClose}>
                X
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
                this account?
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
    let delId = deletedData.id;
    let newData = new FormData();
    newData.append("id", delId);
    const response = await DeleteBatchHandler(newData);
    if (response && response.status === 200) {
      ToastHot.success("Batch ID has been successfully deleted.");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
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
  const popUpForConfirmationForNotReadyPlacement = (processData, type) => {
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
                This Student is not ready for{" "}{type}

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
                    handleCampusNotReady(processData, type);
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
  const popUpForConfirmationForReadyPlacement = (processData, type) => {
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
                This Student is ready for{" "}{type}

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
                    handleCampusReady(processData, type);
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
  const handleCampusReady = async (listing, type) => {
    let data = {
      "admission_id": listing?.id,
      "type": type,// campus/Certificate
      "campus_ready": type == "campus" ? "1" : "",
      "certificate_ready": type == "Certificate" ? "1" : "",
      id_card_ready: type == "id_card" ? "1" : "",
      "certificate_added_by": ""
    }
    const response = await CampusReadyStudent(data);
    if (response && response.status === 200) {
      ToastHot.success("Update Successfully");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  }
  const handleCampusNotReady = async (listing, type) => {
    let data = {
      "admission_id": listing?.id,
      "type": type,// campus/Certificate,
    }
    const response = await CampusNotReadyStudent(data);
    if (response && response.status === 200) {
      ToastHot.success("Update Successfully");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  }
  const handleChangeSearch = (e) => {
    console.log(e);
    const { value } = e.target;
    dispatch({
      type: "SETDATA",
      payload: { name: "searchTerm", value: decodeURI(value) },
    });
  };
  const optimizedVersion = React.useCallback(debounce(handleChangeSearch), []);
  const exportBatch = () => {
    ExportBatchDetails({
      "id": searchParams.get('id')
    }).then((response) => {
      if (response && response.status === 200) {
        ToastHot.success("Batch details have been successfully exported.");
        window.location.href = response.data.file
      } else {
        ToastHot.error("Something went wrong");
      }
    }).catch((error) => {
      ToastHot.error("Something went wrong");
    })
  }
  console.log("State for Account Page-----", state);
  console.log("This is singlepage : ", state.SubscriptionsList);
  return (
    <>
      <Helmet>
        <title>Batch Id </title>
      </Helmet>

      {/* {TOGGLE_ADD_NOTE_MODAL && <AddNoteModal recordType={"1"} admissionData={admissionData} />} */}
      {TOGGLE_ADD_NOTE_MODAL && (
        <AddNoteModal
          from="batch"
          collegeId={searchParams.get('id')}
          admissionData={admissionData}
          recordType={"5"}
          getNote={getNoteList}
          calbackfunc={() => setBottomFlatingButtons(false)}
        />
      )}

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>{state?.batchName ?? ""}</h3>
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
              {user?.roles?.Faculty != "user" &&
                <>
                  <button onClick={() => exportBatch()} className="themeBtn gap-1">
                    <DownloadForOfflineIcon /> Export Batch
                  </button>
                  <Link to="/user/add-batch" className="themeBtn">
                    <i className="material-icons">add</i>Add New
                  </Link>
                  {/* <Link to="/user/take-attendance" className="themeBtn">Take Attendance
                  </Link> */}
                </>
              }
            </div>
          </div>
        </div>
        <div className="admission_thumb_row">
          <div className="admission_thumb_col">
            <div className="box">
              <div className="left_block">
                <p>Total Count</p>
                <h2>{state.StudentOfBatch}</h2>
              </div>
              <div className="right_block">
                <div className="icon_block">
                  <DashboardOutlinedIcon />
                </div>
              </div>
            </div>
          </div>
          {user?.roles?.Faculty != "user" && user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff")) ?
            <>
              <div className="admission_thumb_col">
                <div className="box">
                  <div className="left_block">
                    <p>Total Fees</p>
                    <h2>{state.TotalAmountOfBatch}</h2>
                  </div>
                  <div className="right_block">
                    <div className="icon_block">
                      <PaidOutlinedIcon />
                    </div>
                  </div>
                </div>
              </div>
              <div className="admission_thumb_col">
                <div className="box">
                  <div className="left_block">
                    <p>Total paid</p>
                    <h2>{state.TotalPaidOfBatch}</h2>
                  </div>
                  <div className="right_block">
                    <div className="icon_block">
                      <BeenhereOutlinedIcon />
                    </div>
                  </div>
                </div>
              </div>
              <div className="admission_thumb_col">
                <div className="box">
                  <div className="left_block">
                    <p>pending Payment</p>
                    <h2>{state.TotalPendingOfBatch}</h2>
                  </div>
                  <div className="right_block">
                    <div className="icon_block">
                      <ReportGmailerrorredOutlinedIcon />
                    </div>
                  </div>
                </div>
              </div>
            </> : null
          }
        </div>
        <div className="common-tab-s2">
          <div className="common-tab-s2-col">
            <button
              className={
                paymentToggle == "students"
                  ? "common-tab-s2-btn active"
                  : "common-tab-s2-btn"
              }
              onClick={() => setPaymentToggle("students")}
            >
              Students
            </button>
          </div>
          <div className="common-tab-s2-col">
            <button
              className={
                paymentToggle == "notes"
                  ? "common-tab-s2-btn active"
                  : "common-tab-s2-btn"
              }
              onClick={() => setPaymentToggle("notes")}
            >
              Notes
            </button>
          </div>
        </div>
        <div className="left-right-log-content">
          <div className="left-content max-w-auto">
            {
              paymentToggle == 'students' && (
                <div className="listingMain">
                  {state.loading && <LoadingScreen />}
                  <div className="customTable allaccountsTable table-responsive scrollbox">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Sl No</th>
                          <th>Batch Name</th>
                          <th>Course</th>
                          <th>Name</th>
                          <th>College</th>
                          <th>Phone Number</th>
                          {/* <th>Passout Year</th> */}
                          <th>Department(Semester)</th>

                          {user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff")) ?
                            <>
                              <th>Total Amount</th>
                              <th>Total Paid</th>
                            </> : null}
                          {
                            user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff" || user?.roles?.Admission == "data-operator")) ?
                              <th>Pending Payment</th> : null

                          }

                          {user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff")) ?
                            <>
                              <th>Payment</th>
                              {/* <th className="text-center">Placement Ready</th>
                      <th className="text-center">Certificate Ready</th>
                      <th className="text-center">Id Card Ready</th> */}
                            </> : null
                          }

                          <th className="text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {state.SubscriptionsList &&
                          state.SubscriptionsList.length > 0 &&
                          state.SubscriptionsList.map((listing, index) => (
                            <tr>
                              <td className="w200px prewrap-text" data-th="Sl No">
                                {index + 1}
                              </td>
                              <td data-th="Batch Name" className=" w320px">
                                {state?.batchName ?? ""}
                              </td>
                              <td data-th="Course" className=" w320px">
                                {listing?.course?.name}
                              </td>
                              <td data-th="Name" className=" w320px">

                                <Link to={`/user/payment-list?id=${listing.id}`} className="link-with-icon" target="_blank">
                                  <div className="link-text">

                                    {listing?.name}
                                  </div>
                                  <div className="icon">
                                    <FiArrowRight />
                                  </div>
                                </Link>
                              </td>
                              <td data-th="College" className=" w320px">
                                {listing?.college?.name}
                              </td>
                              <td
                                data-th="Phone Number"
                                className=" w320px"
                              >
                                {listing?.phone}
                              </td>
                              <td
                                data-th="Passout Year"
                                className=" w320px"
                              >
                                {/* {listing?.passout_year} */}
                                {listing?.stream?.name} ({listing?.semester?.name})
                              </td>
                              {user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff")) ?

                                <>
                                  <td
                                    data-th="Total Amount"
                                    className=" w320px"
                                  >
                                    {listing?.total_fees}
                                  </td>
                                  <td data-th="Total Paid" className=" w320px">
                                    {listing?.total_paid}
                                  </td>
                                </> : null


                              }
                              {user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff" || user?.roles?.Admission == "data-operator")) ?
                                <td
                                  data-th="Pending Payment"
                                  className=" w320px"
                                >
                                  {listing?.pending_payment}
                                </td> : null
                              }
                              {user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff")) ?

                                <>
                                  <td data-th="Payment" className="w320px">
                                    {listing?.status == 1 && (
                                      <button
                                        className="themeBtnOutline"
                                        onClick={() => handleClickOpen(listing)}
                                      >
                                        Payment
                                      </button>
                                    )}
                                  </td>
                                  {/* <td data-th="Placement Ready">
                            {listing?.campus_ready ?
                              <div className="yesNotag-status yes">
                                <span className="icon"><FaRegCheckCircle /></span>
                                <span className="text">Yes</span>
                              </div>
                              :
                              <div className="yesNotag-status no">
                                <span className="icon"><GrClose /></span>
                                <span className="text">Not Yet</span>
                              </div>
                            }
                          </td>
                          <td data-th="Created For">
                            {listing?.certificate_ready ?
                              <div className="yesNotag-status yes">
                                <span className="icon"><FaRegCheckCircle /></span>
                                <span className="text">Yes</span>
                              </div>
                              :
                              <div className="yesNotag-status no">
                                <span className="icon"><GrClose /></span>
                                <span className="text">Not Yet</span>
                              </div>
                            }
                          </td>
                          <td data-th="Created For">
                            {listing?.id_card_ready ?
                              <div className="yesNotag-status yes">
                                <span className="icon"><FaRegCheckCircle /></span>
                                <span className="text">Yes</span>
                              </div>
                              :
                              <div className="yesNotag-status no">
                                <span className="icon"><GrClose /></span>
                                <span className="text">Not Yet</span>
                              </div>
                            }
                          </td> */}
                                </> : null
                              }

                              <td className="actionTd w60px" data-th="Action">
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

                                        {/* <MenuItem
                                          onClick={() => navigator(`/user/take-attendance?id=${searchParams.get('id')}`, {
                                            state: {
                                              id: searchParams.get('id'),
                                              batch_id: state?.batchName,
                                              admissionId: listing?.id
                                            },
                                          })}
                                        >
                                          <Box className="icon-container"><MdOutlineRemoveRedEye color="var(--primary-color)" /></Box>
                                          <Box className="text-container">
                                            View Attendance
                                          </Box>{" "}
                                        </MenuItem> */}
                                        {
                                          state?.batchName !== "" &&
                                          <>
                                            {
                                              listing?.id_card_ready ?
                                                <MenuItem
                                                  onClick={() =>
                                                    popUpForConfirmationForNotReadyPlacement(listing, 'id_card')
                                                  }
                                                >
                                                  <Box className="icon-container"><CiEdit color="red" /></Box>
                                                  <Box className="text-container">
                                                    Remove Id card
                                                  </Box>{" "}
                                                </MenuItem>
                                                :
                                                <MenuItem
                                                  onClick={() =>
                                                    popUpForConfirmationForReadyPlacement(listing, 'id_card')
                                                  }
                                                >
                                                  <Box className="icon-container"><HiOutlineCheck color="green" /></Box>
                                                  <Box className="text-container">
                                                    Ready For Id card
                                                  </Box>{" "}
                                                </MenuItem>
                                            }
                                            {
                                              state?.batch_type == "Job" &&
                                              <>
                                                {listing?.campus_ready ?
                                                  <MenuItem
                                                    onClick={() =>
                                                      popUpForConfirmationForNotReadyPlacement(listing, 'campus')
                                                    }
                                                  >
                                                    <Box className="icon-container"><CiEdit color="red" /></Box>
                                                    <Box className="text-container">
                                                      Remove from Placement
                                                    </Box>{" "}
                                                  </MenuItem>
                                                  :
                                                  <MenuItem
                                                    onClick={() =>
                                                      popUpForConfirmationForReadyPlacement(listing, 'campus')
                                                    }
                                                  >
                                                    <Box className="icon-container"><HiOutlineCheck color="green" /></Box>
                                                    <Box className="text-container">
                                                      Ready for Placement
                                                    </Box>{" "}
                                                  </MenuItem>}
                                              </>
                                            }

                                            {
                                              listing?.certificate_ready ?

                                                <MenuItem
                                                  onClick={() =>
                                                    popUpForConfirmationForNotReadyPlacement(listing, 'Certificate')
                                                  }
                                                >
                                                  <Box className="icon-container"><CiEdit color="red" /></Box>
                                                  <Box className="text-container">
                                                    Cancel certificate Request
                                                  </Box>{" "}
                                                </MenuItem>
                                                :
                                                <MenuItem
                                                  onClick={() =>
                                                    popUpForConfirmationForReadyPlacement(listing, 'Certificate')
                                                  }
                                                >
                                                  <Box className="icon-container"><RxFilePlus color="var(--primary-color)" /></Box>
                                                  <Box className="text-container">
                                                    Request for certificate
                                                  </Box>{" "}
                                                </MenuItem>}
                                          </>}
                                        {/* <MenuItem
                                          onClick={() => { popupState.close(); openCloseAddNoteModal(listing) }}
                                        >
                                          <Box className="icon-container"><RiStickyNoteAddLine color="var(--primary-color)" /></Box>
                                          <Box className="text-container">
                                            Add Note
                                          </Box>{" "}
                                        </MenuItem> */}
                                        <MenuItem
                                          onClick={() => {
                                            popupState.close();
                                            navigator(`/user/payment-list?id=${listing.id}`, {
                                              state: listing,
                                            });
                                          }}
                                        >
                                          <Box className="icon-container"><MdOutlineRemoveRedEye color="var(--primary-color)" /></Box>
                                          <Box className="text-container">
                                            View
                                          </Box>{" "}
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
                          <div className="nodata-found-actions">
                            <Link to="/user/add-batch" className="themeBtn">
                              Add Batch
                            </Link>
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              )
            }
            {paymentToggle == "notes" && (
              <div className="col-12 col-md-12">
                <div className="form-group-sec">

                  <div className="log-header">
                    <h3>Notes</h3>
                  </div>

                  <div className="log-body">
                    {VarityOfNotes?.length > 0 &&
                      VarityOfNotes?.map((data, index) => (
                        <div className="log-chat-list-box" key={index}>
                          <div className="log-chat-user-img">
                            <div className="comment_userName">
                              {" "}
                              <Avatar
                                sx={{
                                  bgcolor: "#84b827",
                                }}
                                src={
                                  process.env.REACT_APP_FILE_PATH +
                                  data?.user?.image
                                }
                                alt={data?.user?.first_name}
                              >
                                {data?.user?.first_name?.split("")?.[0]}
                              </Avatar>
                            </div>
                          </div>
                          <div className="log-chat-conversation">
                            <div className="top-text">
                              <div className="note-with-edit-action">
                                <div className="leinfo">
                                  <h4>Note</h4>
                                  <h5>
                                    {moment(data?.created_at).format(
                                      "MMMM Do YYYY, h:mm a"
                                    )}{" "}
                                    By{" "}
                                    <a href="#">
                                      {data?.user?.first_name}{" "}
                                      {data?.user?.last_name}{" "}
                                    </a>
                                  </h5>
                                  <h5>Follow up date - {data?.follow_up_date}</h5>
                                </div>
                              </div>
                            </div>
                            <p>{data?.title}</p>
                            <div className="card-box-text">
                              <p
                                dangerouslySetInnerHTML={{ __html: data.note }}
                              ></p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        {/* ============== start: bottom-flating-buttons ============== */}
        <div className={bottomFlatingButtons ? "bottom-flating-buttons active" : "bottom-flating-buttons"}>
          <ul className={bottomFlatingButtons ? "add-button-action-lists show" : "add-button-action-lists"}>

            <li className="l2 w115px">
              <a id="e-note" className="cursor-pointer" onClick={handleNoteModalOpen}>
                <span>Batch</span>
                <div className="icon-container">
                  <img src="../../../images/note-floating-icon.svg" />
                </div>
              </a>
            </li>
          </ul>
          <ul className={bottomFlatingButtons ? "button-lists active" : "button-lists"}>
            <li>
              <button id="openEvent" className={bottomFlatingButtons ? "dark-btn active-red close-btn" : "dark-btn close-btn"}
                onClick={() => setBottomFlatingButtons(!bottomFlatingButtons)}>
                <img src="../../../images/add-flating-btn.svg" alt="" />
              </button>
            </li>
          </ul>
        </div>
        {bottomFlatingButtons && <div class="bottom-flating-buttons-outerlayout" onClick={() => setBottomFlatingButtons(false)}></div>}
        {/* Start Add or update Schedule Modal   */}
      </div>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          Make payment for {admissionData?.name}
        </DialogTitle>
        <DialogContent>
          <div className="row">
            <div className="col-xs-12">
              <div className="mb-3">
                <label>Due Amount</label>
                <input
                  type="text"
                  readOnly
                  className="form-control"
                  value={
                    Number(admissionData?.total_fees) -
                    Number(admissionData?.total_paid)
                  }
                />
              </div>
            </div>
            <div className="form-group">
              <label>Payment Mode</label>
              <select
                className="form-control"
                name="paymentMode"
                value={formData.paymentMode}
                onChange={handelChangeInput}
              >
                <option value={""}>--- Select Payment Mode ---</option>
                <option value={"online"}>Online</option>
                <option value={"offline"}>Offline</option>
              </select>
              <p className="error-msg">{formData?.paymentModeErrMsg}</p>
            </div>
            <div className="col-xs-12">
              <div className="mb-3">
                <label>Payble Amount</label>
                <input
                  type="text"
                  className="form-control"
                  name="paymentAmount"
                  value={formData.paymentAmount}
                  onChange={handelChangeInput}
                />
              </div>
              <p className="error-msg">{formData?.paymentAmountErrMsg}</p>
            </div>
            <div className="col-xs-12">
              <div className="mb-3">
                <label>Payment Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="paymentDate"
                  value={formData.paymentDate}
                  max={moment().format("YYYY-MM-DD")}
                  onChange={handelChangeInput}
                />
              </div>
              <p className="error-msg">{formData?.paymentAmountErrMsg}</p>
            </div>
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
            <div className="col-xs-12">
              <div className="mb-3">
                <label>Upload File</label>
                <input
                  type="file"
                  id="image"
                  ref={imageRef}
                  onChange={(e) => {
                    setImage(e.target.files[0]);
                    setPreviewImage(URL.createObjectURL(e.target.files[0]));
                  }}
                  className="form-control"
                  name="paymentFile"
                ></input>
                <div className="col-md-4">
                  <div className="imgViewDiv">
                    <img
                      src={
                        previewImage ??
                        "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"
                      }
                      style={{ height: "200px", width: "200px" }}
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
        <DialogActions>
          <button className="themeBtnOutline" onClick={handleClose}>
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
              "Submit Payment"
            )}
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
}

// import React from 'react'

// const SingaleBatch = () => {
//   return (
//     <div>SingaleBatch</div>
//   )
// }

// export default SingaleBatch
