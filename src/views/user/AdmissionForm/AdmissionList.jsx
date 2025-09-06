import React, { useState, useEffect, useReducer, useRef } from "react";
import { Helmet } from "react-helmet";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useGlobalStore from "../../../hooks/useGlobalStore";
import { RiStickyNoteAddLine } from "react-icons/ri";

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
import { Box, Button } from "@mui/material";
import { RiCloseLargeFill } from "react-icons/ri";
import { FiArrowRight } from "react-icons/fi";
import { HiOutlineCheck } from "react-icons/hi2";
import { MdOutlineAssignmentReturned } from "react-icons/md";
import { AiOutlineClose } from "react-icons/ai";
import { RxFilePlus } from "react-icons/rx";
import { TbPencilPlus } from "react-icons/tb";
import { MdAssignmentAdd } from "react-icons/md";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { CiEdit } from "react-icons/ci";
import { MdDeleteOutline } from "react-icons/md";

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
  CampusReadyStudent,
  CampusNotReadyStudent,
  downLoadAdmissionFormData,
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
  CourseList: [],
  CollegeList: [],
  StreamList: [],
  assignedToMe: false,
  loading: false,
  validate: false,
};
export default function AdmissionList() {
  const today = new Date();
  const firstDayOfThisMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );
  const formatedDay = moment(firstDayOfThisMonth).format("YYYY-MM-DD");
  const formatDate = (date) => date.toISOString().split("T")[0];
  const [state, dispatch] = useReducer(Reducer, initState);
  const [paymentloader, setPaymentLoader] = useState(false);
  const { user } = useSelector((state) => state.user);
  const [seemoreDropdownFilter, setSeemoreDropdownFilter] = useState(false);
  const imageRef = useRef();
  const navigator = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const batchId = queryParams.get("batchId") || "";
  const note = queryParams.get("note") || "";

  console.log('formatedDay', formatedDay, formatDate(today));
  // console.log("batchId", batchId);
  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
  const [startDate, setStartDate] = useState(formatedDay);
  const [endDate, setEndDate] = useState(formatDate(today));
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
  const hasPermissionFor = (moduleName) => {
    return user?.permissions?.some(
      (item) => item.id === moduleName && item.permission === "Yes"
    );
  }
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
    const response = await GetAdmissionList({
      searchTerm: isSearchValid,
      startDate: state.searchTerm == "" ? startDate : "",
      endDate: state.searchTerm == "" ? endDate : "",
      staff_id: staffId,
      created_by: createdBy,
      batchId: batchId,
      page: page,
      notassigned: state.assignedToMe,
      courseId: state.selectedCourse.join(","),
      collegeId: state.selectedCollege.join(","),
      streamId: state.selectedStream.join(","),
      limit: 10,
      not_completed_payment: notCompletedPayment,
      note: note
    });
    console.log("response admissionlist", response);
    if (response.status === 200) {
      // setIsError(true)
      if (response?.data) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "SubscriptionsList", value: response.data.data },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalItem", value: response.data.total_count },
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
    let newData = new FormData();
    newData.append("admission_id", delId);
    const response = await DeleteAdmissionFormHandler(newData);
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
            not_completed_payment: notCompletedPayment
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
      getFilterWithPaginationList();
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
      getFilterWithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  }
  const assignBatchHandler = async () => {
    if (assignBatchId == "") {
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
  const downloadAdmissionForm = async (id) => {
    const response = await downLoadAdmissionFormData({
      admission_id: id,
    });
    if (response && response.data) {
      if (response.data.status === 200) {
        console.log("download response", response);
        // window.location.href = response.data.path;
        window.open(response.data.path, "_blank");
        // handleDownload(response.data.path)
      } else {
      }
    } else {
      console.log("error");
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

  return (
    <>
      <Helmet>
        <title>Admission List</title>
      </Helmet>
      {TOGGLE_ADD_NOTE_MODAL && <AddNoteModal recordType={"1"} admissionData={admissionData} />}
      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Admission List</h3>
            <div className="left-actions onlyfor-responsive flex-auto">
              <Link to="/user/admission" className="themeBtn">
                <i className="material-icons">add</i>New Admission
              </Link>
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
              <Link to="/user/admission" className="themeBtn onlyfor-desktop">
                <i className="material-icons">add</i>New Admission
              </Link>

              {user && (user?.role == "admin" || (user?.roles?.Admission && (user?.roles?.Admission == "admin" ||
                user?.roles?.Admission == "admin-staff" ||
                user?.roles?.Admission == "data-operator"))) ? (
                <div className="form-group">
                  <select
                    class="form-control"
                    aria-label="Default select example"
                    name="staffId"
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                  >
                    <option selected value={""}>
                      ---Creaded For---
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
              ) : null}

              <button className="custom-toggle-check-btn">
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
                    <span>Not Assign</span>
                  </span>
                </div>
              </button>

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
                    {user && (user?.role == "admin" || (user?.roles?.Admission && (user?.roles?.Admission == "admin" ||
                      user?.roles?.Admission == "admin-staff" ||
                      user?.roles?.Admission == "data-operator"))) ? (
                      <li className="dropdown-menu-col">
                        <div className="with-left-text-label-input-box">
                          <div className="left-text-label">Creaded By :</div>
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
                        <div className="left-text-label">Course :</div>
                        <Select
                          isMulti
                          isClearable
                          options={state.CourseList}
                          value={state.CourseList.filter((country) =>
                            state.selectedCourse.includes(country.id)
                          )}
                          onChange={(selectedOption) =>
                            dispatch({
                              type: "SETDATA",
                              payload: {
                                name: "selectedCourse",
                                value:
                                  selectedOption.map((element) => element.id) ||
                                  [],
                              },
                            })
                          }
                        // menuIsOpen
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
                    <li className="dropdown-menu-col">
                      <div className="with-left-text-label-input-box">
                        <div className="left-text-label">
                          Not Completed Payment :
                        </div>
                        <button className="custom-toggle-check-btn w124px">
                          <input
                            type="checkbox"
                            className="toggle-controller"
                            checked={notCompletedPayment}
                            value={notCompletedPayment}
                            onChange={(e) =>
                              setNotCompletedPayment((prev) => !prev)
                            }
                            name="notCompletedPayment"
                          />
                          <div className="toggle-inner">
                            <span>
                              <span>Not Completed</span>
                            </span>
                          </div>
                        </button>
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
                      <button
                        className="themeBtnOutline submit-btn"
                        onClick={ExportList}
                      >
                        Export
                      </button>
                      {/* ) : null} */}
                      <button
                        className="themeBtn submit-btn"
                        onClick={() => getFilterWithPaginationList()}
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
                      min={startDate}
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
              </div>
            </div>
          </div>
        </div>

        <div className="admission_thumb_row">
          <div className="admission_thumb_col">
            <div className="box">
              <div className="left_block">
                <p>Total Count</p>
                <h2>{state.totalItem}</h2>
              </div>
              <div className="right_block">
                <div className="icon_block">
                  <DashboardOutlinedIcon />
                </div>
              </div>
            </div>
          </div>
          {user?.role == "admin" || (user?.roles?.Admission?.length > 0 &&
            user?.roles?.Admission[0] !== "data-operator" &&
            user?.roles?.Admission[0] !== "admin-staff" &&
            user?.roles?.Admission[0] !== "certificate-manager") ||
            user?.id === parseInt(staffId) ? (
            <>
              <div className="admission_thumb_col">
                <div className="box">
                  <div className="left_block">
                    <p>Total Sale</p>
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
                    <p>Net paid</p>
                    <h2>{state.TotalPaidOfBatch}</h2>
                  </div>
                  <div className="right_block">
                    <div className="icon_block">
                      <BeenhereOutlinedIcon />
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : null}
          {user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff" || user?.roles?.Admission == "data-operator") || user?.roles?.Admission == "user") ? (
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
          ) : null}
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
                  <th className="sticky w160px" style={{ left: "80px" }}>
                    Admission Date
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
                  <th>Batch Name</th>
                  <th>Course</th>
                  <th>College</th>
                  <th>Stream</th>
                  <th>Passout Year</th>
                  {user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff" || user?.roles?.Admission == "data-operator") || user?.roles?.Admission == "user") ?
                    <>
                      <th>Total Amount</th>
                      <th>Total Paid</th>
                    </> : null
                  }
                  <th>Pending Payment</th>
                  <th>Payment</th>
                  {/* <th>Referral Amount</th> */}
                  <th>Created For</th>
                  <th className="text-center sticky position-right-0">
                    Action
                  </th>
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
                        data-th="Admission Date"
                        className="sticky w160px"
                        style={{ left: "80px" }}
                      >
                        <div className="link-text">
                          {listing?.admission_date
                            ? moment(listing?.admission_date).format(
                              "MM/DD/YYYY"
                            )
                            : "-"}
                        </div>
                      </td>
                      <td
                        data-th="Name"
                        className="sticky w160px"
                        style={{ left: "80px" }}
                      >
                        <Link
                          to={`/user/payment-list?id=${listing.id}`}
                          state={listing}
                          target="_blank"
                          className="link-with-icon"
                        >
                          <div className="link-text">{listing?.name}</div>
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
                        {listing?.phone}
                      </td>
                      <td className="w200px prewrap-text" data-th="batch Name">
                        {listing?.batch?.batch_name || "Not assigned"}
                      </td>
                      <td className="w320px" data-th="Course">
                        {listing?.course}
                      </td>

                      <td data-th="College" className="w320px">
                        {listing?.college}
                      </td>
                      <td data-th="Stream" className="w320px">
                        {listing?.stream}
                      </td>

                      <td data-th="Passout Year" className="w320px">
                        {listing?.passout_year}
                      </td>
                      {user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff" || user?.roles?.Admission == "data-operator") || user?.roles?.Admission == "user") ?
                        <>
                          <td data-th="Total Amount" className="w320px">
                            {listing?.total_fees}
                          </td>
                          <td data-th="Total Paid" className="w320px">
                            {listing?.total_paid}
                          </td>
                        </> : null}

                      <td data-th="Pending Payment" className="w200px">
                        {listing?.pending_payment}/{listing?.pending_fees}
                      </td>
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
                      {/* <td data-th="Created By" className="w320px">
                        {listing?.refferal?.amount || "-"}
                      </td> */}
                      <td data-th="Created For" className="w320px">
                        {listing?.created_for_details?.first_name}{" "}
                        {listing?.created_for_details?.last_name}
                      </td>
                      <td
                        className="actionTd w60px sticky position-right-0"
                        data-th="Action"
                      >
                        {listing?.status == 0 ? (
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
                                    onClick={() => {
                                      navigator("/user/admission", {
                                        state: listing,
                                      });
                                    }}
                                  >
                                    <Box className="text-container">
                                      Edit Draft
                                    </Box>
                                  </MenuItem>
                                </Menu>
                              </div>
                            )}
                          </PopupState>
                        ) : (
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
                                    onClick={async () => {
                                      popupState.close()
                                      setRefarraModal(true);
                                      setAdmissionData(listing);
                                      getRefAmountsById(listing?.refferal?.id);
                                    }}
                                  >
                                    <Box className="icon-container"><TbPencilPlus color="var(--primary-color)" /></Box>
                                    <Box className="text-container">
                                      Add/Edit Ref.
                                    </Box>{" "}
                                  </MenuItem>
                                  <MenuItem
                                    onClick={() => {
                                      popupState.close()
                                      openCloseAddNoteModal(listing)
                                    }}
                                  >
                                    <Box className="icon-container"><RiStickyNoteAddLine color="var(--primary-color)" /></Box>
                                    <Box className="text-container">
                                      Add Note
                                    </Box>{" "}
                                  </MenuItem>
                                  {user?.role == "admin" || (hasPermissionFor(1)) ? (
                                    <MenuItem
                                      onClick={() => {
                                        popupState.close()
                                        downloadAdmissionForm(listing?.id)
                                      }}
                                    >
                                      <Box className="icon-container"><MdOutlineAssignmentReturned color="var(--primary-color)" /></Box>
                                      <Box className="text-container">
                                        Download Receipt
                                      </Box>{" "}
                                    </MenuItem>) : null
                                  }
                                  {
                                    listing?.batch &&
                                    <>
                                      {
                                        listing?.id_card_ready ?
                                          <MenuItem
                                            onClick={() => {
                                              popupState.close()
                                              popUpForConfirmationForNotReadyPlacement(listing, 'id_card')
                                            }}
                                          >
                                            <Box className="icon-container"><AiOutlineClose color="red" /></Box>
                                            <Box className="text-container">
                                              Remove Id card
                                            </Box>{" "}
                                          </MenuItem>
                                          :
                                          <MenuItem
                                            onClick={() => {
                                              popupState.close();
                                              popUpForConfirmationForReadyPlacement(listing, 'id_card')
                                            }}
                                          >
                                            <Box className="icon-container"><HiOutlineCheck color="green" /></Box>
                                            <Box className="text-container">
                                              Ready For Id card
                                            </Box>{" "}
                                          </MenuItem>
                                      }
                                      {listing?.batch?.batch_type == "Job" ?
                                        <>
                                          {listing?.campus_ready ?
                                            <MenuItem
                                              onClick={() => {
                                                popupState.close();
                                                popUpForConfirmationForNotReadyPlacement(listing, 'campus')
                                              }}
                                            >
                                              <Box className="icon-container"><AiOutlineClose color="red" /></Box>
                                              <Box className="text-container">
                                                Remove from Placement
                                              </Box>{" "}
                                            </MenuItem>
                                            :
                                            <MenuItem
                                              onClick={() => {
                                                popupState.close();
                                                popUpForConfirmationForReadyPlacement(listing, 'campus')
                                              }}
                                            >
                                              <Box className="icon-container"><HiOutlineCheck color="green" /></Box>
                                              <Box className="text-container">
                                                Ready for Placement
                                              </Box>{" "}
                                            </MenuItem>
                                          }
                                        </> : null
                                      }

                                      {
                                        listing?.certificate_ready ?

                                          <MenuItem
                                            onClick={() => {
                                              popupState.close();
                                              popUpForConfirmationForNotReadyPlacement(listing, 'Certificate')
                                            }}
                                          >
                                            <Box className="icon-container"><AiOutlineClose color="red" /></Box>
                                            <Box className="text-container">
                                              Cancel certificate Request
                                            </Box>{" "}
                                          </MenuItem>
                                          :
                                          <MenuItem
                                            onClick={() => {
                                              popupState.close();
                                              popUpForConfirmationForReadyPlacement(listing, 'Certificate')
                                            }}
                                          >
                                            <Box className="icon-container"><RxFilePlus color="var(--primary-color)" /></Box>
                                            <Box className="text-container">
                                              Request for certificate
                                            </Box>{" "}
                                          </MenuItem>}
                                    </>}
                                  <Link
                                    to={`/user/payment-list?id=${listing.id}`}
                                    state={listing}
                                    target="_blank"
                                    style={{ color: "inherit" }}
                                  >
                                    <MenuItem>
                                      <Box className="icon-container"><MdOutlineRemoveRedEye color="var(--primary-color)" /></Box>
                                      <Box className="text-container">
                                        View Admission
                                      </Box>{" "}
                                    </MenuItem>
                                  </Link>
                                  {/* <MenuItem
                                    onClick={() => {
                                      setScheduledPaymentsModal('true')
                                    }}
                                  >
                                    <Box className="text-container">
                                      Scheduled Payments
                                    </Box>
                                  </MenuItem> */}

                                  {(user?.role == "admin" || (user?.roles?.Admission?.length > 0 && (user?.roles?.Admission[0] == "admin" || user?.roles?.Admission[0] == "admin-staff" || user?.roles?.Admission[0] == "data-operator")))
                                    ? (
                                      <MenuItem
                                        onClick={() => {
                                          popupState.close()
                                          setAssignModal(true);
                                          setAdmissionData(listing);
                                          setAssignBatchId(
                                            listing?.batch?.batch_id ?? ""
                                          );
                                        }}
                                      >
                                        <Box className="icon-container"><MdAssignmentAdd color="var(--primary-color)" /></Box>
                                        <Box className="text-container">
                                          Assign Batch
                                        </Box>
                                      </MenuItem>
                                    ) : null}
                                  <div className="menu-divider"></div>
                                  <MenuItem
                                    onClick={() => {
                                      navigator("/user/editadmission-list", {
                                        state: listing,
                                      });
                                    }}
                                  >
                                    <Box className="icon-container"><CiEdit color="var(--primary-color)" /></Box>
                                    <Box className="text-container">Edit</Box>
                                  </MenuItem>

                                  <MenuItem
                                    onClick={() => {
                                      popupState.close();
                                      popUpForConfirmation(
                                        index,
                                        listing,
                                        "delete"
                                      );
                                    }}
                                  >
                                    <Box className="icon-container"><MdDeleteOutline color="red" /></Box>
                                    <Box className="text-container">Delete</Box>
                                  </MenuItem>
                                </Menu>
                              </div>
                            )}
                          </PopupState>
                        )}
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
                    <Link to="/user/admission" className="themeBtn">
                      Add Admission
                    </Link>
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
      <Dialog
        open={assignModal}
        onClose={() => setAssignModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="theme-modal-s1"
      >
        <DialogTitle id="alert-dialog-title">Assign Batch ID</DialogTitle>
        <DialogContent>
          <div className="row">
            <div className="form-group">
              <label>Assign Batch ID</label>
              {/* <select
                className="form-control"
                name="paymentMode"
                value={assignBatchId}
                onChange={(e) => setAssignBatchId(e.target.value)}
              >
                <option value={""}>--- Select Batch ---</option>

                {batchIdList.length > 0 &&
                  batchIdList?.map((it, ind) => {
                    return (
                      <option key={ind} value={it?.id}>
                        {it?.batch_id}
                      </option>
                    );
                  })}
                  
              </select> */}
              <Select
                // isMulti
                // isClearable
                options={batchIdList?.length > 0 && batchIdList.map((it) => ({ label: it?.batch_id, value: it?.id, id: it?.id }))}
                value={
                  batchIdList
                    .map((item) => ({
                      label: item?.batch_id,
                      value: item?.id,
                    }))
                    .find((opt) => opt.value == assignBatchId) || null
                }
                onChange={(selectedOption) =>
                  setAssignBatchId(selectedOption.value)
                }
                menuPosition='fixed'
              />
              <p className="error-msg">{formData?.paymentModeErrMsg}</p>
            </div>
          </div>
        </DialogContent>
        <DialogActions>
          <button
            className="themeBtnOutline"
            onClick={() => setAssignModal(false)}
          >
            Close
          </button>
          <button className="themeBtn" onClick={assignBatchHandler} autoFocus>
            {assignLoader ? (
              <Loader
                loaderWidth={"30px"}
                loaderHeight={"30px"}
                position={"relative"}
              />
            ) : (
              "Assign"
            )}
          </button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={refarraModal}
        onClose={() => setRefarraModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">Add Refarrala Amount</DialogTitle>
        <DialogContent>
          <div className="row">
            <div className="form-group">
              <label>
                Referral Amount Rs:{" "}
                <b>{admissionData?.refferal?.amount ?? 0}</b>
              </label>

              <input
                className="form-control"
                name="reffamount"
                type="number"
                placeholder="Enter Refarral Amount"
                onChange={(e) => setRefamount(e.target.value)}
              />
            </div>
          </div>
        </DialogContent>
        <DialogActions>
          <button
            className="themeBtnOutline"
            onClick={() => setRefarraModal(false)}
          >
            Close
          </button>
          {admissionData && admissionData?.refferal?.amount > 0 ? (
            <button
              className="themeBtn"
              onClick={UpdateRefarralAmount}
              autoFocus
            >
              {refLoader ? (
                <Loader
                  loaderWidth={"30px"}
                  loaderHeight={"30px"}
                  position={"relative"}
                />
              ) : (
                "Update Amount"
              )}
            </button>
          ) : (
            <button className="themeBtn" onClick={AddRefarralAmount} autoFocus>
              {refLoader ? (
                <Loader
                  loaderWidth={"30px"}
                  loaderHeight={"30px"}
                  position={"relative"}
                />
              ) : (
                "Add Amount"
              )}
            </button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}
