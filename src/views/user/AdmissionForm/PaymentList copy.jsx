import React, {
  useState,
  useEffect,
  useReducer,
  useRef,
  useCallback,
} from "react";
import { Helmet } from "react-helmet";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import useGlobalStore from "../../../hooks/useGlobalStore";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot from "react-hot-toast";
import { confirmAlert } from "react-confirm-alert"; // Import
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import Reducer from "../../../services/Reducer";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { Alert, Avatar, Divider } from "@mui/material";

import {
  DeleteAdmissionFormHandler,
  downLoadAdmissionFormData,
  EditPayment,
  getAdmissionFormData,
  GetAllSchedulePayment,
  GetNoteList,
  GetPayment,
  ScheduledPaymentAdd,
} from "../../../actions/mainAction";
import Loader from "../../../utils/Loader";
import moment from "moment";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import { ZodError } from "zod";
import { paymentFormValidate } from "../../../validation/admitionFormValidate";
import { handelError } from "../../../helpers/common";
import AddNoteModal from "../../../components/Modals/AddNoteModal";
import { useSelector } from "react-redux";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  loading: false,
  validate: false,
};

export default function PaymentList() {
  const [state, dispatch] = useReducer(Reducer, initState);
  const location = useLocation();
  const { user } = useSelector((state) => state.user);
  const imageRef = useRef();
  const [paymentToggle, setPaymentToggle] = useState("logs");
  const [bottomFlatingButtons, setBottomFlatingButtons] = useState(false);
  const [queryString] = useSearchParams();
  const navigate = useNavigate();

  const [dataReceived, setDataReceived] = useState(null);

  const [paymentloader, setPaymentLoader] = useState(false);

  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [admissiondata, setAdmissionData] = useState({});
  const [noteList, setNoteData] = useState([]);
  const [schedulePaymentList, setSchedulePaymentList] = useState([]);

  const [open, setOpen] = React.useState(false);
  const [editPaymentModal, setEditPaymentModal] = React.useState(false);
  const [addUpdateScheduleModal, setAddUpdateScheduleModal] =
    React.useState(false);
  const [image, setImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [paymentSlip, setPaymentSlipimage] = useState({});
  const [paymentId, setPaymentId] = useState("");

  const handleClickOpenModal = (data) => {
    if (data.length > 0) {
      let payments = data.map((it) => ({
        paymentDate: it?.schedule_date,
        paymentAmount: it?.amount,
      }));
      setPaymentdata(payments);
      setAddUpdateScheduleModal(true);
    } else {
      setAddUpdateScheduleModal(true);
    }
  };

  const [formData, setFormData] = useState({
    paymentMode: "",
    paymentModeErr: false,
    paymentModeErrMsg: "",
    paymentAmount: "",
    paymentAmountErr: false,
    paymentAmountErrMsg: "",
    prevPaymentAmount: "",
    prevpaymentAmountErr: false,
    prevpaymentAmountErrMsg: "",
    paymentDate: moment().format("YYYY-MM-DD") || "",
    paymentDateErr: false,
    paymentDateErrMsg: "",
    paymentRefNumber: "",
    paymentRefNumberErr: false,
    paymentRefNumberErrMsg: "",
  });
  const [Paymentdata, setPaymentdata] = useState([
    {
      paymentDate: "",
      paymentDateErr: false,
      paymentDateErrMsg: "",
      paymentAmount: "",
      paymentAmountErr: false,
      paymentAmountErrMsg: "",
    },
  ]);

  const { TOGGLE_ADD_NOTE_MODAL, toggleForModal } = useGlobalStore();
  const hasPermissionFor = (moduleName) => {
    return user?.permissions?.some(
      (item) => item.id === moduleName && item.permission === "Yes"
    );
  }
  const handleNoteModalOpen = () => {
    toggleForModal('TOGGLE_ADD_NOTE_MODAL')
  }
  useEffect(() => {
    if (queryString.get("id")) {
      setDataReceived({ id: queryString.get("id") });
      // navigate('/user/payment-list', { replace: true })
    }
  }, [navigate, queryString]);

  useEffect(() => {
    if (dataReceived) {
      getAdmissionData();
      getNoteList();
      getallSchedulePayment();
    }
  }, [dataReceived]);

  const getAdmissionData = async () => {
    const response = await getAdmissionFormData({
      admission_id: dataReceived?.id,
    });
    if (response && response.data) {
      if (response.data.status === 200) {
        setAdmissionData(response?.data?.data);
      } else {
      }
    } else {
      console.log("error");
    }
  };
  const getNoteList = async () => {
    const response = await GetNoteList({ admission_id: dataReceived?.id });
    if (response && response.data) {
      if (response.data.status === 200) {
        setNoteData(response?.data?.data);
      } else {
      }
    } else {
      console.log("error");
    }
  };
  const getallSchedulePayment = async () => {
    const response = await GetAllSchedulePayment({
      admission_id: dataReceived?.id,
    });
    // console.log("response scheduled payment", response);
    if (response && response.data) {
      if (response.status === 200) {
        setSchedulePaymentList(response?.data?.payment_schedule);
      } else {
      }
    } else {
      console.log("error");
    }
  };
  const remove = (index) => {
    const updatedParcels = Paymentdata.filter((_, i) => i !== index);
    setPaymentdata(updatedParcels);
  };
  const addMore = () => {
    let data = {
      paymentDate: "",
      payAmount: "",
    };
    setPaymentdata([...Paymentdata, data]);
  };
  const getData = (e, index) => {
    const { name, value } = e.target;
    const updatePayment = [...Paymentdata];
    let error = false;
    let errorMsg = "";

    if (name === "paymentDate" && !value) {
      error = true;
      errorMsg = "Payment Date is required.";
    } else if (
      name === "paymentAmount" &&
      (!value || isNaN(value) || parseFloat(value) <= 0)
    ) {
      error = true;
      errorMsg = "Enter a valid amount.";
    }

    updatePayment[index] = {
      ...updatePayment[index],
      [name]: value,
      [`${name}Err`]: error,
      [`${name}ErrMsg`]: errorMsg,
    };

    setPaymentdata(updatePayment);
  };

  const addSchedulePayment = async () => {
    // Check if all fields are valid
    const invalidFields = Paymentdata.some(
      (it) =>
        !it.paymentDate ||
        !it.paymentAmount ||
        isNaN(it.paymentAmount) ||
        parseFloat(it.paymentAmount) <= 0
    );

    if (invalidFields) {
      // Update errors for invalid fields
      const updatedPaymentData = Paymentdata.map((it) => ({
        ...it,
        paymentDateErr: !it.paymentDate,
        paymentDateErrMsg: !it.paymentDate ? "Payment Date is required." : "",
        paymentAmountErr:
          !it.paymentAmount ||
          isNaN(it.paymentAmount) ||
          parseFloat(it.paymentAmount) <= 0,
        paymentAmountErrMsg:
          !it.paymentAmount ||
            isNaN(it.paymentAmount) ||
            parseFloat(it.paymentAmount) <= 0
            ? "Enter a valid amount."
            : "",
      }));

      setPaymentdata(updatedPaymentData);

      // Show a toast message for validation errors
      ToastHot.error(
        "Please correct the highlighted errors before submitting."
      );
      return;
    }

    // Proceed with the API call if validation passes
    try {
      const response = await ScheduledPaymentAdd({
        admission_id: dataReceived?.id,
        data: Paymentdata.map((it) => ({
          paymentAmount: it?.paymentAmount,
          paymentDate: it?.paymentDate,
        })),
        // amount: Paymentdata?.map((it) => it?.paymentAmount) || [],
        // schedule_date: Paymentdata?.map((it) => it?.paymentDate) || [],
      });

      if (response && response.status === 200) {
        ToastHot.success("Added successfully");
        setAddUpdateScheduleModal(false);
        setPaymentdata([
          {
            paymentDate: "",
            paymentDateErr: false,
            paymentDateErrMsg: "",
            paymentAmount: "",
            paymentAmountErr: false,
            paymentAmountErrMsg: "",
          },
        ]);
        getallSchedulePayment();
      } else {
        ToastHot.error(response?.data?.message);
        setPaymentLoader(false);
      }
    } catch (error) {
      console.log("err", error);
      ToastHot.error("An error occurred while adding the schedule.");
    }
  };

  const downloadAdmissionForm = async () => {
    const response = await downLoadAdmissionFormData({
      admission_id: dataReceived?.id,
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
  const handleChange = (event, value) => {
    setPage(value);
  };

  const getFilterwithPaginationList = useCallback(async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetPayment({
      admissionId: dataReceived?.id,
      searchTerm: state.searchTerm,
      startDate: startDate,
      endDate: endDate,
    });
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "SubscriptionsList", value: response.data.data },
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
    }
  }, [dataReceived?.id, endDate, startDate, state.searchTerm]);

  useEffect(() => {
    if (dataReceived && dataReceived?.id) {
      getFilterwithPaginationList();
    }
  }, [dataReceived, getFilterwithPaginationList, page, state.searchTerm]);

  const popUpForConfirmation = (index, deletedData, type) => {
    // confirmAlert({
    // title: 'Confirm to delete this',
    // message: 'You want to delete this account?',
    // buttons: [
    //     {
    //         label: 'Yes',
    //         onClick: () => deleteContact(index, deletedData)
    //     },
    //     {
    //         label: 'No',
    //         onClick: () => console.log('Click No')
    //     }
    // ]
    //     title: 'Confirm to delete this',                        // Title dialog
    //     message: 'You want to delete this account?',               // Message dialog
    //     childrenElement: () => <div>Custom UI</div>,       // Custom UI or Component
    //     confirmLabel: 'Yes',                           // Text button confirm
    //     cancelLabel: 'Cancel',                             // Text button cancel
    //     onConfirm: () => deleteContact(index, deletedData),    // Action after Confirm
    //     onCancel: () => alert('Action after Cancel'),      // Action after Cancel
    //     overlayClassName: "overlay-custom-class-name"      // Custom overlay class name
    // });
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
      getFilterwithPaginationList();
      getAdmissionData();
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

  const handleChangeSearch = (e) => {
    console.log(e);
    const { value } = e.target;
    dispatch({
      type: "SETDATA",
      payload: { name: "searchTerm", value: decodeURI(value) },
    });
  };
  const optimizedVersion = React.useCallback(debounce(handleChangeSearch), []);

  console.log("State for Account Page-----", state);

  const handleClickOpen = (data) => {
    setOpen(true);
    setPaymentSlipimage(data);
  };

  const handleClose = () => {
    setOpen(false);
    setPaymentSlipimage({});
  };
  const handleClickEdit = (data) => {
    console.log("data", data, admissiondata);
    setEditPaymentModal(true);
    setFormData({
      paymentMode: data?.payment_type,
      paymentModeErr: false,
      paymentModeErrMsg: "",
      paymentAmount: data?.payment,
      paymentAmountErr: false,
      paymentAmountErrMsg: "",
      paymentDate: moment(data?.payment_date).format("YYYY-MM-DD") || "",
      paymentDateErr: false,
      paymentDateErrMsg: "",
      prevPaymentAmount: data?.payment,
      prevpaymentAmountErr: false,
      prevpaymentAmountErrMsg: "",
      paymentRefNumber: data?.ref_id,
      paymentRefNumberErr: false,
      paymentRefNumberErrMsg: "",
    });
    setPreviewImage(data?.payment_slip);
    setPaymentId(data?.id);
  };
  const handelChangeInput = (_event) => {
    setFormData((_prevState) => ({
      ..._prevState,
      [_event.target.name]: _event.target.value,
      [`${_event.target.name}Err`]: false,
      [`${_event.target.name}ErrMsg`]: "",
    }));
  };
  const makePaymentHandler = async () => {
    // console.log(
    //   "first",
    //   formData.paymentAmount,
    //   formData.prevPaymentAmount,
    //   Number(admissiondata?.total_fees) - Number(admissiondata?.total_paid)
    // );
    if (Number(formData.paymentAmount) > Number(formData.prevPaymentAmount)) {
      if (
        formData.paymentAmount >
        Number(admissiondata?.total_fees - admissiondata?.total_paid)
      ) {
        return ToastHot.error("Payble amount is greater then pending amount");
      }
    } else {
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
      newData.append("payment_id", paymentId);
      newData.append("admission_id", admissiondata?.id);
      newData.append("payment", formData.paymentAmount);
      newData.append("payment_date", formData?.paymentDate);
      newData.append("payment_type", formData.paymentMode);
      newData.append("ref_id", formData.paymentRefNumber);
      if (image) {
        newData.append("payment_slip", image);
      }
      const response = await EditPayment(newData);
      if (response && response.status === 200) {
        ToastHot.success("Payment successfull");
        imageRef.current.value = null;
        setPreviewImage(null);
        getFilterwithPaginationList();
        getAdmissionData();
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
          prevPaymentAmount: "",
          prevpaymentAmountErr: false,
          prevpaymentAmountErrMsg: "",
          paymentRefNumber: "",
          paymentRefNumberErr: false,
          paymentRefNumberErrMsg: "",
        });
        setEditPaymentModal(false);
      } else {
        ToastHot.error("Something went wrong");
        setPaymentLoader(false);
      }
    }
  };
  return (
    <>
      <Helmet>
        <title>Payment List</title>
      </Helmet>
      {TOGGLE_ADD_NOTE_MODAL && (
        <AddNoteModal admissionData={admissiondata} getNote={getNoteList} calbackfunc={() => setBottomFlatingButtons(false)} />
      )}
      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          {/* <div className="left">
            <h3>Payment List</h3>
          </div> */}
          {/* <div className="right">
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
              <div className="dateFilter">
                <div className="colItem">
                  <div className="form-group">
                    <input
                      type="date"
                      value={startDate}
                      className="form-control"
                      name="Start Date"
                      placeholder="Start Date"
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
                      placeholder="End Date"
                      onChange={(e) => setEndDate(e.target.value)}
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
          </div> */}
        </div>
        <div className=" admissionForm-wrapper-sec">
          <div class="payment-user-info-card">
            <div className="top-info">
              <figure>
                {/* <div className="user-image">
                  ag
                </div> */}
                <figcaption>
                  <h3>{admissiondata?.name}</h3>
                  <ul className="label-with-value-lists">
                    <li className="w-100">
                      <label>Email :</label>
                      <p>{admissiondata?.email}</p>
                    </li>
                    <li className="w-100">
                      <label>Phone Number :</label>
                      <p>{admissiondata?.phone}</p>
                    </li>
                  </ul>
                </figcaption>
              </figure>

              <div class="right">
                {user?.role == "admin" || (hasPermissionFor(1)) ? (

                  <button className="themeBtn" onClick={downloadAdmissionForm}>
                    <FileDownloadOutlinedIcon /> Download Receipt
                  </button>) : null}

                <Link to={"/user/alladmission-list"} className="themeBtn">
                  Back To Form
                </Link>
              </div>
            </div>
            <div className="bottom-info">
              <ul className="label-with-value-lists">
                <li>
                  <label>College :</label>
                  <p>{admissiondata?.college}</p>
                </li>
                <li>
                  <label>Stream :</label>
                  <p>{admissiondata?.stream}</p>
                </li>
                <li>
                  <label>Semester :</label>
                  <p>{admissiondata?.semester}</p>
                </li>
                <li>
                  <label>Created By :</label>
                  <p>
                    {" "}
                    {admissiondata?.user_details?.first_name}{" "}
                    {admissiondata?.user_details?.last_name}{" "}
                  </p>
                </li>
              </ul>
              <div className="batch-id">
                Batch Id :<span>{admissiondata?.batch?.batch_name ?? "-"}</span>
              </div>
            </div>
          </div>
          <div className="common-tab-s2">
            <div className="common-tab-s2-col">
              <button
                className={
                  paymentToggle == "logs"
                    ? "common-tab-s2-btn active"
                    : "common-tab-s2-btn"
                }
                onClick={() => setPaymentToggle("logs")}
              >
                Log
              </button>
            </div>
            {user?.roles?.Faculty != "user" &&
              <div className="common-tab-s2-col">
                <button
                  className={
                    paymentToggle == "details"
                      ? "common-tab-s2-btn active"
                      : "common-tab-s2-btn"
                  }
                  onClick={() => setPaymentToggle("details")}
                >
                  Details
                </button>
              </div>
            }
          </div>
          {paymentToggle == "logs" && (
            <>
              {user?.role == "admin" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff")) ? (

                <div className="listingMain custom_min_height payment_details_listing">
                  <div className="row">
                    <div className="col-12 col-md-12">
                      <div className="form-group-sec">
                        <div className="form-group-title">
                          <h3>Payment Details</h3>
                        </div>
                        <Divider
                          sx={{ marginBottom: 2, backgroundColor: "#ced4da" }}
                        />
                        <div className="priview-content">
                          <div className="priview-content-row">
                            <div className="priview-content-col">
                              <div className="box">
                                <h6>Total Fees</h6>
                                <p>{admissiondata?.actual_fees}</p>
                              </div>
                            </div>
                            {/* <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Initial Payment</h6>
                                    <p>{admissiondata?.initial_payment}</p>
                                  </div>
                                </div> */}
                            <div className="priview-content-col">
                              <div className="box">
                                <h6>Pending Payment</h6>
                                <p>{admissiondata?.pending_payment}</p>
                              </div>
                            </div>
                            <div className="priview-content-col">
                              <div className="box">
                                <h6>Total Paid</h6>
                                <p>{admissiondata?.total_paid}</p>
                              </div>
                            </div>
                            <div className="priview-content-col">
                              <div className="box d-flex justify-content-end">
                                <button class="themeBtn d-flex">
                                  <i className="material-icons">add</i> Add New
                                  Payment
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {state.loading && <LoadingScreen />}
                  <div className="customTable allaccountsTable table-responsive scrollbox">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Sl No</th>
                          <th>Payment Date</th>
                          <th>Payment Ref No</th>
                          <th>Amount</th>
                          <th>Payment Mode</th>
                          <th>Payment Slip</th>
                          <th>Edit</th>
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
                              <td data-th="Payment Date" className="w320px">
                                {moment(listing?.payment_date).format(
                                  "DD-MM-YYYY, h:mm a"
                                )}
                              </td>
                              <td data-th="Payment Ref No" className="w320px">
                                {listing?.ref_id}
                              </td>
                              <td data-th="Amount" className="w320px">
                                {listing?.payment}
                              </td>
                              <td data-th="Payment Mode" className="w320px">
                                {listing?.payment_type}
                              </td>

                              <td data-th="Payment Slip" className="w320px">
                                <button
                                  className="themeBtnOutline"
                                  onClick={() => handleClickOpen(listing)}
                                >
                                  View
                                </button>
                              </td>
                              <td data-th="Payment Slip" className="w320px">
                                <button
                                  className="themeBtnOutline"
                                  onClick={() => handleClickEdit(listing)}
                                >
                                  Edit
                                </button>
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

                  {state.SubscriptionsList &&
                    state.SubscriptionsList.length > 0 && (
                      <div className="tablePagination">
                        <div className="left">
                          <p>
                            Results {page !== 1 ? page * 10 - 9 : page} -{" "}
                            {state.totalItem > page * 10
                              ? page * 10
                              : state.totalItem}{" "}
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
                    )}
                </div>) : null
              }
              {user?.role == "admin" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff")) ? (
                <div className="schedule_payment_box mt-4">
                  <div className="title_block d-flex justify-content-between align-items-center mb-4">
                    <h3>Schedule Payment</h3>
                    <button
                      class="themeBtn"
                      onClick={() => handleClickOpenModal(schedulePaymentList)}
                    >
                      <i className="material-icons">add</i> Add or update Schedule
                    </button>
                  </div>
                  <div className="listingMain custom_min_height">
                    <div className="customTable allaccountsTable table-responsive scrollbox">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Id</th>
                            <th>Schedule Date</th>
                            <th>Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {schedulePaymentList.length > 0 &&
                            schedulePaymentList?.map((data, ind) => {
                              return (
                                <tr key={ind}>
                                  <td>{ind + 1}</td>
                                  <td>{data?.schedule_date}</td>
                                  <td>{data?.amount}</td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                    <div className="tablePagination">
                      <div className="left">
                        <p>Results 1 - 10</p>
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
                  </div>
                </div>) : null
              }
              <div className="col-12 col-md-12">
                <div className="form-group-sec">
                  {/* <div className="note-preview-wrapper inpage">
                    <div className='form-group-title'>
                      <h3>Note Details</h3>
                      <button onClick={openCloseAddNoteModal} className="themeBtn">Add Note</button>
                    </div>
                    <div className="note-lists">
                      {noteList?.length > 0 &&
                        noteList.map((data, index) => (
                          <div className="note-col">
                            <div className="note-box">
                              <div className="text-col">
                                <h4>{index + 1} Title: </h4>
                                  <p>{data.title}</p>
                              </div>
                              <div className="text-col">
                                <h4>Note:</h4>
                                <p dangerouslySetInnerHTML={{ __html: data.note }}></p>
                              </div>
                            </div>
                          </div>
                        ))
                      }
                    </div>
                  </div> */}
                  <div className="title_block d-flex justify-content-between align-items-center mb-4">
                    <h3>Notes</h3>
                    {/* <button
                      class="themeBtn"
                      onClick={handleNoteModalOpen}
                    >
                      Add Notes
                    </button> */}
                  </div>
                  {noteList.length > 0 &&
                    noteList.map((data, index) => (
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
                              {/* <div class="rgAction">
                              <button id="edit-log" class="add-note-btn" type="button"><img src="/images/pencil-blue-icon.svg" alt="" /><span>Edit</span></button>
                              <button class="add-note-btn del-btn" id="delete-log" type="button"><img src="/images/delbtn.svg" alt="" /><span>  Delete</span></button>
                            </div> */}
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
            </>
          )}
          {paymentToggle == "details" && (
            <>
              <>
                <div className="admissionForm-sec">
                  <div className="custom-container">
                    <div className="admissionForm-wrapper">
                      <div className="row">
                        <div className="col-12 col-md-12">
                          <div className="form-group-sec">
                            <Alert
                              variant="filled"
                              severity="success"
                              sx={{ justifyContent: "center" }}
                            >
                              Your admission Details
                            </Alert>
                            <div className="form-group-title">
                              <h3>Personal Details</h3>
                            </div>
                            <Divider
                              sx={{
                                marginBottom: 3,
                                backgroundColor: "#ced4da",
                              }}
                            />
                            <div className="priview-content">
                              <div className="priview-content-row">
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Name</h6>
                                    <p>{admissiondata?.name}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Date of Birth</h6>
                                    <p>
                                      {moment(admissiondata?.dob).format(
                                        "DD-MM-YYYY"
                                      )}
                                    </p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Gender</h6>
                                    <p>{admissiondata?.gender}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Email</h6>
                                    <p>{admissiondata?.email}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Phone Number</h6>
                                    <p>{admissiondata?.phone}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Present Address</h6>
                                    <p>{admissiondata?.present_address}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Permanent Address</h6>
                                    <p>{admissiondata?.permanent_address}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>College</h6>
                                    <p>{admissiondata?.college}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Stream</h6>
                                    <p>{admissiondata?.stream}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Semester</h6>
                                    <p>{admissiondata?.semester}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Passout Year</h6>
                                    <p>{admissiondata?.passout_year}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-12 col-md-12">
                          <div className="form-group-sec">
                            <div className="form-group-title">
                              <h3>Guardian Details</h3>
                            </div>
                            <Divider
                              sx={{
                                marginBottom: 3,
                                backgroundColor: "#ced4da",
                              }}
                            />
                            <div className="priview-content">
                              <div className="priview-content-row">
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Name</h6>
                                    <p>{admissiondata?.guardian_name}</p>
                                  </div>
                                </div>

                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Relation</h6>
                                    <p>{admissiondata?.guardian_relation}</p>
                                  </div>
                                </div>

                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Phone Number</h6>
                                    <p>{admissiondata?.guardian_phone}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-12 col-md-12">
                          <div className="form-group-sec">
                            <div className="form-group-title">
                              <h3>Course Details</h3>
                            </div>
                            <Divider
                              sx={{
                                marginBottom: 3,
                                backgroundColor: "#ced4da",
                              }}
                            />
                            <div className="priview-content">
                              <div className="priview-content-row">
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Course</h6>
                                    <p>{admissiondata?.course}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Duration</h6>
                                    <p>{admissiondata?.duration}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Class Mode</h6>
                                    <p>{admissiondata?.class_mode}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Payment Mode</h6>
                                    <p>{admissiondata?.initial_payment_type}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Total Fees</h6>
                                    <p>{admissiondata?.actual_fees}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Initial Payment</h6>
                                    <p>{admissiondata?.initial_payment}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Pending Payment</h6>
                                    <p>{admissiondata?.pending_payment}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Total Paid</h6>
                                    <p>{admissiondata?.total_paid}</p>
                                  </div>
                                </div>
                                <div className="priview-content-col">
                                  <div className="box">
                                    <h6>Payment Slip</h6>
                                    <img
                                      src={admissiondata?.initial_payment_slip}
                                      style={{
                                        height: "200px",
                                        width: "200px",
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            </>
          )}
          <div className="common-page-center-action">
            <Link to={"/user/alladmission-list"} className="themeBtn">
              Back To Form
            </Link>
          </div>
        </div>
      </div>
      {/* ============== start: bottom-flating-buttons ============== */}
      <div className={bottomFlatingButtons ? "bottom-flating-buttons active" : "bottom-flating-buttons"}>
        <ul className={bottomFlatingButtons ? "add-button-action-lists show" : "add-button-action-lists"}>

          <li className="l2 w115px">
            <a id="e-note" className="cursor-pointer" onClick={handleNoteModalOpen}>
              <span>Note</span>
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

      <Dialog
        open={addUpdateScheduleModal}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          Add or update Schedule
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
                    Number(admissiondata?.total_fees) -
                    Number(admissiondata?.total_paid)
                  }
                />
              </div>
            </div>
            <div className="col-xs-12">
              {Paymentdata?.map((it, ind) => {
                return (
                  <div className="row" key={ind}>
                    <div className="col-xs-12 col-sm-6">
                      <div className="mb-3">
                        <label>Payment Date</label>
                        <input
                          type="date"
                          className="form-control"
                          name="paymentDate"
                          value={it?.paymentDate}
                          onChange={(e) => getData(e, ind)}
                        />
                        <p className="error-msg">{it?.paymentDateErrMsg}</p>
                      </div>
                    </div>
                    <div className="col-xs-12 col-sm-6">
                      <div className="mb-3">
                        <label>Payble Amount</label>
                        <input
                          type="text"
                          className="form-control"
                          name="paymentAmount"
                          value={it?.paymentAmount}
                          onChange={(e) => getData(e, ind)}
                        />
                        <p className="error-msg">{it?.paymentAmountErrMsg}</p>
                      </div>
                    </div>

                    <div className="col-xs-6 col-sm-3">
                      <button
                        className="btn btn-danger"
                        onClick={() => remove(ind)}
                      >
                        - Remove
                      </button>
                    </div>
                  </div>
                );
              })}

              <button class="themeBtn d-flex" onClick={addMore}>
                <i className="material-icons">add</i> Add New
              </button>
            </div>
          </div>
        </DialogContent>
        <DialogActions>
          <button
            className="themeBtnOutline"
            onClick={() => setAddUpdateScheduleModal(false)}
          >
            Close
          </button>
          <button className="themeBtn" autoFocus onClick={addSchedulePayment}>
            Update Payment
          </button>
        </DialogActions>
      </Dialog>

      {/* End Add or update Schedule Modal   */}

      <Dialog
        open={open}
        onClose={() => setEditPaymentModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">payment slip</DialogTitle>
        <DialogContent>
          <div className="row">
            <img src={paymentSlip?.payment_slip} />
          </div>
        </DialogContent>
        <DialogActions>
          <button className="themeBtnOutline" onClick={handleClose}>
            Close
          </button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={editPaymentModal}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          Make payment for {admissiondata?.name}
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
                    Number(admissiondata?.total_fees) -
                    Number(admissiondata?.total_paid)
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
              "Update Payment"
            )}
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
}
