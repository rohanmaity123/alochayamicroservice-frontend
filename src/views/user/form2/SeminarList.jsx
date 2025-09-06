import React, { useState, useEffect, useReducer, useRef } from "react";
import useAuth from "../../../hooks/useAuth";
import { Helmet } from "react-helmet";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useGlobalStore from "../../../hooks/useGlobalStore";

import Select from "react-select";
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
import { Box, Button, Tooltip } from "@mui/material";
import { RiCloseLargeFill } from "react-icons/ri";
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
  AddRefarral,
  GetRefarralById,
  GetAllRefarral,
  UpdateRefarral,
  GetSeminarList,
  DeleteSeminarFormHandler,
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
import { FaCaretDown } from "react-icons/fa6";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import moment from "moment";
import AddNoteModal from "../../../components/Modals/AddNoteModal";
import { Form } from "react-bootstrap";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  TotalAmountOfBatch: "",
  TotalPendingOfBatch: "",
  TotalPaidOfBatch: "",
  TotalAddedAmount: "",
  TotalSignUpAmount: "",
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

const statusOption = [
  { label: "Active", value: 1 },
  { label: "Upcomming", value: 2 },
  { label: "Completed", value: 3 },
  { label: "Cancelled", value: 4 },
];
export default function SeminarList() {
  const today = new Date();
  const twoDaysBack = new Date(today);
  const nextSevenDays = new Date(today);
  nextSevenDays.setDate(today.getDate() + 7);
  const formatedSevenDays = moment(nextSevenDays).format("YYYY-MM-DD");
  twoDaysBack.setDate(today.getDate() - 2);
  const nextMonth = new Date(today);
  nextMonth.setMonth(today.getMonth() + 1);
  console.log('nextMonth', nextMonth)
  // const backday = new Date(
  //   twoDaysBack.getFullYear(),
  //   twoDaysBack.getMonth(),
  //   1
  // );
  const formatedDay = moment(twoDaysBack).format("YYYY-MM-DD");

  const [state, dispatch] = useReducer(Reducer, initState);
  const [paymentloader, setPaymentLoader] = useState(false);
  const { user } = useSelector((state) => state.user);
  const [seemoreDropdownFilter, setSeemoreDropdownFilter] = useState(false);
  const imageRef = useRef();
  const navigator = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const batchId = queryParams.get("batchId") || "";
  console.log("batchId", batchId);
  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
  const [startDate, setStartDate] = useState(formatedDay);
  const [endDate, setEndDate] = useState(moment(nextMonth).format("YYYY-MM-DD"));
  const [staffList, setStaffList] = useState([]);
  const [staffId, setStaffId] = useState("");
  const [createdBy, setCreatedBy] = useState("");

  const [image, setImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [paymentRefNo, setPaymentRefNo] = useState("");
  const [formData, setFormData] = useState({
    paymentMode: "",
    paymentModeErr: false,
    paymentModeErrMsg: "",
    paymentDate: moment().format("YYYY-MM-DD") || "",
    paymentDateErr: false,
    paymentDateErrMsg: "",
    paymentAmount: "",
    paymentAmountErr: false,
    paymentAmountErrMsg: "",
    paymentRefNumber: "",
    paymentRefNumberErr: false,
    paymentRefNumberErrMsg: "",
  });

  const [refamount, setRefamount] = useState("");
  const [assignModal, setAssignModal] = useState(false);
  const [refarraModal, setRefarraModal] = useState(false);
  const [scheduledPaymentsModal, setScheduledPaymentsModal] = useState(false);
  const [assignLoader, setAssignLoader] = useState(false);
  const [refLoader, setRefloader] = useState(false);
  const [assignBatchId, setAssignBatchId] = useState("");
  const [batchIdList, setBatchIdList] = useState([]);
  const [refList, setRefList] = useState([]);
  const [minDate, setMindate] = useState("");
  const [maxDate, setMaxdate] = useState("");
  const [notCompletedPayment, setNotCompletedPayment] = useState(false);

  const { TOGGLE_ADD_NOTE_MODAL, toggleForModal } = useGlobalStore();

  const openCloseAddNoteModal = (data) => {
    setAdmissionData(data);
    toggleForModal("TOGGLE_ADD_NOTE_MODAL");
  };

  const handleChange = (event, value) => {
    setPage(value);
  };
  const handelChangeInput = (_event) => {
    setFormData((_prevState) => ({
      ..._prevState,
      [_event.target.name]: _event.target.value,
      [`${_event.target.name}Err`]: false,
      [`${_event.target.name}ErrMsg`]: "",
    }));
  };
  const isSearchValid = state.searchTerm.length >= 4 ? state.searchTerm : "";
  useEffect(() => {
    getFilterWithPaginationList();
  }, [
    page,
    isSearchValid,
    staffId,
    batchId,
    state.assignedToMe,
    notCompletedPayment,
  ]);

  useEffect(() => {
    getsCourseList();
    getsCollegeList();
    getsStreamList();
    getStaffList();
    getBatchIdList();
    getsSemesterList();
  }, []);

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

  const getsCourseList = async () => {
    const response = await GetCourseList(10000, 1);
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({
          type: "SETDATA",
          payload: {
            name: "CourseList",
            value: getListFormat(response.data.data, "name"),
          },
        });
      }
    } else {
      console.log("error");
    }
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
  const getsSemesterList = async () => {
    const response = await GetSemesterList(10000, 1);
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({
          type: "SETDATA",
          payload: {
            name: "SemesterList",
            value: getListFormat(response.data.data, "name"),
          },
        });
      }
    } else {
      console.log("error");
    }
  };
  // ---------------All Refarall Api Calling--------------------
  const AddRefarralAmount = async () => {
    setRefloader(true);
    let newData = new FormData();
    newData.append("admission_id", admissionData?.id);
    newData.append("counsellor_id", admissionData?.created_for_details?.id);
    newData.append("amount", refamount);
    const response = await AddRefarral(newData);
    if (response && response.status === 200) {
      ToastHot.success("Amount Added successfull");
      getFilterWithPaginationList();
      setRefarraModal(false);
      setRefloader(false);
      setRefamount("");
    } else {
      ToastHot.error("Something went wrong");
      setRefloader(false);
    }
  };
  const UpdateRefarralAmount = async () => {
    setRefloader(true);
    let newData = new FormData();
    newData.append("id", admissionData?.refferal?.id);
    newData.append("admission_id", admissionData?.id);
    newData.append("counsellor_id", admissionData?.admin_id);
    newData.append("amount", refamount);
    const response = await UpdateRefarral(newData);
    if (response && response.status === 200) {
      ToastHot.success("Amount Updated successfull");
      getFilterWithPaginationList();
      setRefarraModal(false);
      setRefloader(false);
      setRefamount("");
    } else {
      ToastHot.error("Something went wrong");
      setRefloader(false);
    }
  };

  const getRefAmountsById = async (id) => {
    const response = await GetRefarralById(id);
    if (response && response.data) {
      console.log("my-res", response);
      // setIsError(true)
      if (response.data.status === 200) {
        setRefamount(response.data?.data?.amount);
        console.log("refamount by id : ", refamount);
      }
    } else {
      console.log("error");
    }
  };

  console.log("refamount: ", refamount);

  console.log("refList: ", refList);
  const getBatchIdList = async () => {
    const response = await GetBatchList(10000, 1);
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        setBatchIdList(response.data.data);
      }
    } else {
      console.log("error");
    }
  };
  //---------------------------End Refarral Api Calling----------------------
  const getStaffList = async () => {
    const response = await GetStafList({ searchTerm: "", page: 1, limit: 100 });
    if (response && response.data) {
      if (response.data.status === 200) {
        setStaffList(response?.data?.data);
      } else {
        setStaffList([]);
      }
    } else {
      console.log("error");
    }
  };
  const getFilterWithPaginationList = async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetSeminarList({
      page: page,
      limit: 10,
      form_date: state.searchTerm == "" ? startDate : "",
      to_date: state.searchTerm == "" ? endDate : "",
      facultyId: createdBy,
      semesterId: state.selectedSemester.join(","),
      streamId: state.selectedStream.join(","),
      collegeId: state.selectedCollege.join(","),
    });
    console.log("response admissionlist", response.data.seminars);
    if (response.status === 200) {
      // setIsError(true)
      if (response?.data) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "SubscriptionsList", value: response.data.seminars },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalItem", value: response.data.total },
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
        dispatch({
          type: "SETDATA",
          payload: {
            name: "TotalAddedAmount",
            value: response.data.total_added_amount,
          },
        });
        dispatch({
          type: "SETDATA",
          payload: {
            name: "TotalSignUpAmount",
            value: response.data.total_signup_amount,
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

    const response = await DeleteSeminarFormHandler(delId);
    if (response && response.status === 200) {
      ToastHot.success("Form has been successfully deleted.");
      getFilterWithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  const searchDateWise = () => {
    getFilterWithPaginationList();
  };

  const [exportFileName, setExportFileName] = useState("");

  const ExportList = async () => {
    if (exportFileName == "") {
      ToastHot.error("Please enter a valid filename");
      return;
    }

    confirmAlert({
      customUI: ({ onClose }) => {
        const handleExport = (event) => {
          event.preventDefault();

          if (exportFileName == "") {
            ToastHot.error("Please enter a valid filename");
            return;
          }

          onClose();
          ExportAdmissions({
            name: exportFileName,
            searchTerm: state.searchTerm,
            startDate: state.searchTerm == "" ? startDate : "",
            endDate: state.searchTerm == "" ? endDate : "",
            staff_id: staffId,
            created_by: createdBy,
            batchId: batchId,
            notassigned: state.assignedToMe,
            courseId: state.selectedCourse.join(","),
            collegeId: state.selectedCollege.join(","),
            streamId: state.selectedStream.join(","),
          })
            .then((response) => {
              if (response && response.status == 200) {
                ToastHot.success("Form has been successfully exported.");
              } else {
                ToastHot.error("Something went wrong");
              }
            })
            .catch((error) => {
              ToastHot.error("Something went wrong");
            });
        };

        return (
          <form
            onSubmit={handleExport}
            className="custom-ui-alert-popup default-alert-popup"
            style={{ width: "500px" }}
          >
            <div className="alert-popup-headerpart">
              <h1>Are you sure?</h1>
              <div className="alert-popup-close" onClick={onClose}>
                X
              </div>
            </div>
            <div className="alert-popup-bodypart">
              {/* <Form.Group className="mb-3" controlId="formBasicEmail">
                <Form.Control
                  type="text"
                  placeholder="Provide file name"
                  required
                  value={exportFileName}
                  onChange={(event) => setExportFileName(event.target.value)}
                  readOnly
                />
              </Form.Group> */}
            </div>
            <div className="alert-actions">
              <div className="alert-actions-col">
                <button onClick={onClose} className="alert--cancel-btn">
                  No
                </button>
              </div>
              <div className="alert-actions-col">
                <button className="alert--submit-btn" type="submit">
                  Yes, Export it!
                </button>
              </div>
            </div>
          </form>
        );
      },
    });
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
  const phoneNumberFormat = (value) => {
    let x = value.replace(/\D/g, "").match(/(\d{0,3})(\d{0,3})(\d{0,4})/);
    value = !x[2] ? x[1] : "(" + x[1] + ") " + x[2] + (x[3] ? "-" + x[3] : "");
    console.log(value);
    return value;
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

  const [open, setOpen] = React.useState(false);
  const [refopen, setRefopen] = React.useState(false);
  const [admissionData, setAdmissionData] = useState({});
  const [paymentAmount, setPaymentAmount] = useState("");
  const handleClickOpen = (data) => {
    setOpen(true);
    setAdmissionData(data);
  };
  console.log("myData : ", admissionData);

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
    const response = await AddPayment(newData);
    if (response && response.status === 200) {
      ToastHot.success("Payment successfull");
      imageRef.current.value = null;
      setPreviewImage(null);
      getFilterWithPaginationList();
      setPaymentLoader(false);
      setFormData({
        paymentMode: "",
        paymentModeErr: false,
        paymentModeErrMsg: "",
        paymentAmount: "",
        paymentAmountErr: false,
        paymentAmountErrMsg: "",
        paymentRefNumber: "",
        paymentRefNumberErr: false,
        paymentRefNumberErrMsg: "",
      });
      handleClose();
    } else {
      ToastHot.error("Something went wrong");
      setPaymentLoader(false);
    }
  };

  const assignBatchHandler = async () => {
    if (assignBatchId.trim() == "") {
      return toast.error("select assign batch");
    }
    setAssignLoader(true);
    let newData = new FormData();
    newData.append("admission_id", admissionData?.id);
    newData.append("batch_id", assignBatchId);
    const response = await AssignBatch(newData);
    if (response && response.status === 200) {
      ToastHot.success("Assign successfull");
      getFilterWithPaginationList();
      setAssignModal(false);
      setAssignLoader(false);
    } else {
      ToastHot.error("Something went wrong");
      setAssignLoader(false);
    }
  };

  useEffect(() => {
    if (user && (user?.role == "admin" || (user?.roles?.Admission && user?.roles?.Admission == "data-operator"))) {
      const today = new Date();

      const getFormattedDate = (date) => date.toISOString().split("T")[0];

      // Define constraints based on role
      const isDataOperator = user && (user?.roles?.Admission && user?.roles?.Admission === "data-operator") ? true : false;
      console.log('isDataOperator', isDataOperator)
      const maxDate = getFormattedDate(today);
      const minDate = isDataOperator
        ? getFormattedDate(new Date(today.setDate(today.getDate() - 7))) // 7 days before today
        : null; // No restriction for other roles
      setMindate(minDate);
      setMaxdate(maxDate);
    }
  }, [user]);

  const getData = (e) => {
    dispatch({ type: "ONCHANGE", payload: e });
  };

  const handleChangeForFilter = (e) => {
    dispatch({ type: "ONCHANGE_CHECKBOX", payload: e });
  };
  const hasPermissionFor = (moduleName) => {
    return user?.permissions?.some(
      (item) => item.id === moduleName && item.permission === "Yes"
    );
  };
  return (
    <>
      <Helmet>
        <title>Activity</title>
      </Helmet>
      {TOGGLE_ADD_NOTE_MODAL && <AddNoteModal admissionData={admissionData} />}
      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Activity</h3>
            <div className="left-actions flex-auto onlyfor-responsive">
              {
                (user?.role == "admin")
                  || (hasPermissionFor(1))
                  || (hasPermissionFor(2)) ?
                  (<Link to="/user/seminar-add" className="themeBtn responsive-icon-btn">
                    <span className="btnIcon"><i className="material-icons">add</i></span> <span className="btnText">New Activity</span>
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
                    }} arrow title={"New Activity Form"} >
                      <div className="tooltip-overlay-for-responsive"></div>
                    </Tooltip>
                  </Link>) : null}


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
              <div className="dropdown ">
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
                    {user && user?.role == "admin" || (user?.roles?.Admission && (user?.roles?.Admission == "admin" ||
                      user?.roles?.Admission == "admin-staff" ||
                      user?.roles?.Admission == "data-operator")) ? (
                      <li className="dropdown-menu-col">
                        <div className="with-left-text-label-input-box">
                          <div className="left-text-label">Faculty :</div>
                          <select
                            class="filter-box form-control"
                            aria-label="Default select example"
                            name="createdBy"
                            value={createdBy}
                            onChange={(e) => setCreatedBy(e.target.value)}
                          >
                            <option selected value={""}>
                              Select
                            </option>
                            {staffList?.map((it, ind) => {
                              return (
                                <option value={it?.id} key={ind}>
                                  {it?.first_name} {it?.last_name}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      </li>
                    ) : null}
                    <li className="dropdown-menu-col">
                      <div className="with-left-text-label-input-box">
                        <div className="left-text-label">Semester :</div>
                        <Select
                          isMulti
                          isClearable
                          options={state.SemesterList}
                          value={state.SemesterList.filter((country) =>
                            state.selectedSemester.includes(country.id)
                          )}
                          onChange={(selectedOption) =>
                            dispatch({
                              type: "SETDATA",
                              payload: {
                                name: "selectedSemester",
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
                        <div className="left-text-label">Department :</div>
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
                    {/* ) : (
                      ""
                    )} */}
                    <div className="multiple-button">
                      {/* <button
                        className="themeBtnOutline submit-btn"
                        onClick={ExportList}
                      >
                        Export
                      </button> */}
                      {/* ) : null} */}
                      <button
                        className="themeBtn submit-btn"
                        onClick={() => {
                          getFilterWithPaginationList();
                          setSeemoreDropdownFilter(!seemoreDropdownFilter);
                        }}
                      >
                        Apply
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
            </div>
          </div>
          <div className="right">
            <div className="rightInner">
              <div className="searchGroup onlyfor-desktop">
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
              {
                (user?.role == "admin")
                  || (hasPermissionFor(1))
                  || (hasPermissionFor(2)) ?
                  <Link to="/user/seminar-add" className="themeBtn onlyfor-desktop">
                    <i className="material-icons">add</i>New Activity Form
                  </Link> : null}

              <div className="dropdown onlyfor-desktop">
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
                    {user && user?.role == "admin" || (user?.roles?.Admission && (user?.roles?.Admission == "admin" ||
                      user?.roles?.Admission == "admin-staff" ||
                      user?.roles?.Admission == "data-operator")) ? (
                      <li className="dropdown-menu-col">
                        <div className="with-left-text-label-input-box">
                          <div className="left-text-label">Faculty :</div>
                          <select
                            class="filter-box form-control"
                            aria-label="Default select example"
                            name="createdBy"
                            value={createdBy}
                            onChange={(e) => setCreatedBy(e.target.value)}
                          >
                            <option selected value={""}>
                              Select
                            </option>
                            {staffList?.map((it, ind) => {
                              return (
                                <option value={it?.id} key={ind}>
                                  {it?.first_name} {it?.last_name}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      </li>
                    ) : null}
                    <li className="dropdown-menu-col">
                      <div className="with-left-text-label-input-box">
                        <div className="left-text-label">Semester :</div>
                        <Select
                          isMulti
                          isClearable
                          options={state.SemesterList}
                          value={state.SemesterList.filter((country) =>
                            state.selectedSemester.includes(country.id)
                          )}
                          onChange={(selectedOption) =>
                            dispatch({
                              type: "SETDATA",
                              payload: {
                                name: "selectedSemester",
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
                        <div className="left-text-label">Department :</div>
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
                    {/* ) : (
                      ""
                    )} */}
                    <div className="multiple-button">
                      {/* <button
                        className="themeBtnOutline submit-btn"
                        onClick={ExportList}
                      >
                        Export
                      </button> */}
                      {/* ) : null} */}
                      <button
                        className="themeBtn submit-btn"
                        onClick={() => {
                          getFilterWithPaginationList();
                          setSeemoreDropdownFilter(!seemoreDropdownFilter);
                        }}
                      >
                        Apply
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
                      // max={maxDate}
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
                      min={startDate}
                      // max={maxDate}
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
              </div>
            </div>
          </div>
        </div>

        <div className="listingMain">
          {state.loading && <LoadingScreen />}
          <div className="customTable allaccountsTable table-responsive scrollbox">
            <table className="table">
              <thead>
                <tr className="sticky">
                  <th className="sticky w80px" style={{ left: "0" }}>
                    Sl No
                  </th>

                  <th>Date</th>
                  <th>Time</th>
                  <th>Type</th>
                  <th>College</th>


                  <th>Subject</th>
                  <th>Details</th>
                  <th>Faculty</th>
                  <th>Point of Contacts</th>
                  <th>Status</th>
                  <th className="text-center sticky position-right-0">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {state.SubscriptionsList &&
                  state.SubscriptionsList.length > 0 &&
                  state.SubscriptionsList.map((listing, index) => (
                    <tr className={
                      moment(listing?.date).isBefore(moment().add(7, 'days'), 'day') &&
                        statusOption.find((option) => option.value == listing?.status)?.label == "Upcomming" ? "no-tr" : statusOption.find(
                          (option) => option.value == listing?.status
                        )?.label == "Completed" ? "yes-tr" : ""}>
                      {
                        console.log('moment(listing?.date).format("MM/DD/YYYY") < formatedSevenDays', moment(listing?.date).format("MM/DD/YYYY") < formatedSevenDays, statusOption.find((option) => option.value == listing?.status)?.label)
                      }
                      <td
                        data-th="Sl No"
                        className="w80px sticky position-left-0 prewrap-text"
                      >
                        {index + 1}
                      </td>

                      <td
                        data-th="Date"
                        className="sticky w160px"
                      // style={{ left: "calc(80px + 160px)" }}
                      >
                        {/* {listing?.date
                          ? moment(listing?.date).format("MM/DD/YYYY")
                          : "-"}{" "} */}
                        {moment(listing?.date).format("Do MMM YYYY")}
                      </td>
                      <td className="sticky w160px" data-th="Time">
                        {listing?.time}
                      </td>
                      <td className="w320px" data-th="Type">
                        {listing?.type?.name || "-"}
                      </td>

                      <td data-th="College" className="w320px">

                        <Link
                          to={`/user/colleges-details?id=${listing?.college?.id}`}
                          state={listing}
                          target="_blank"
                          className="link-with-icon"
                        >
                          <div className="link-text">{listing?.college?.name}</div>
                          <div className="icon">
                            <FiArrowRight />
                          </div>
                        </Link>
                      </td>

                      <td data-th="Subject" className="w320px">
                        {listing?.subject}
                      </td>
                      <td data-th="Details" className="w320px" style={{ border: '1px solid #ddd' }}>
                        {/* {listing?.year_of_pass || "-"} */}
                        {
                          listing?.details?.length > 0
                          && listing?.details?.map((item, idx) => (
                            <div style={{ border: '1px solid #ddd' }}>
                              <span key={idx} >
                                Department - {item?.stream?.name || "-"},
                              </span>
                              <span key={idx}>
                                Semester - {item?.semester?.name || "-"},
                              </span>
                              <span key={idx}>
                                Year of Passout - {item?.year_of_pass || "-"}
                              </span>
                            </div>
                          ))
                        }
                      </td>
                      <td data-th="Faculty" className="w320px">
                        {/* {listing?.faculty &&
                          `${listing?.faculty?.first_name} ${listing?.faculty?.last_name}`} */}
                        {listing?.faculty?.length > 0
                          && listing?.faculty?.map((item, idx) => (
                            <span key={idx}>
                              {`${item?.first_name} ${item?.last_name}`}
                              {idx < listing?.faculty.length - 1 ? ", " : ""}
                            </span>
                          ))}
                      </td>
                      <td data-th="Point of Contacts" className="w320px">
                        {listing?.contact_person?.length > 0
                          && listing?.contact_person?.map((item, idx) => (
                            <span key={idx}>
                              {`${item?.first_name} ${item?.last_name}`}
                              {idx < listing?.contact_person.length - 1 ? ", " : ""}
                            </span>
                          ))}
                      </td>
                      <td data-th="Status" className="w200px">
                        {statusOption.find(
                          (option) => option.value == listing?.status
                        )?.label || ""}
                      </td>

                      <td
                        className="actionTd w60px sticky position-right-0"
                        data-th="Action"
                      >
                        <PopupState variant="popover" popupId="demo-popup-menu">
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
                                  onClick={() => {
                                    navigator("/user/edit-seminar", {
                                      state: listing,
                                    });
                                  }}
                                >
                                  Edit
                                </MenuItem>

                                <MenuItem
                                  onClick={() => {
                                    popUpForConfirmation(
                                      index,
                                      listing,
                                      "delete"
                                    );
                                  }}
                                >
                                  Delete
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
                    {
                      (user?.role == "admin")
                        || (hasPermissionFor(1))
                        || (hasPermissionFor(2)) ?
                        <Link to="/user/seminar-add" className="themeBtn">
                          Add New Activity
                        </Link> : null}
                  </div>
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
      </div>
    </>
  );
}
