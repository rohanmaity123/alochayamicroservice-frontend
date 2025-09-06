import React, {
  useState,
  useEffect,
  useReducer,
  useRef,
  useCallback,
} from "react";
import { Helmet } from "react-helmet";
import { TiEdit } from "react-icons/ti";
import { DownloadOutlined } from "@mui/icons-material";
import { FiFileText } from "react-icons/fi";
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
import { IoCameraOutline } from "react-icons/io5";
import {
  Tooltip
} from "@mui/material";
import {
  AddPayment,
  DeleteAdmissionFormHandler,
  downLoadAdmissionFormData,
  EditPayment,
  getAdmissionFormData,
  GetAllSchedulePayment,
  GetMilestonesData,
  GetNoteList,
  GetPayment,
  getProjectdataById,
  GetProjectNoteList,
  ScheduledPaymentAdd,
  UpdateCv,
  UploadImageStudent,
  VarityOfNotes,
} from "../../../actions/mainAction";
import Loader from "../../../utils/Loader";
import moment from "moment";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import { ZodError } from "zod";
import { paymentFormValidate } from "../../../validation/admitionFormValidate";
import { handelError } from "../../../helpers/common";
import AddNoteModal from "../../../components/Modals/AddNoteModal";
import { useSelector } from "react-redux";
import { CameraAltOutlined } from "@mui/icons-material";
import { GiCheckMark } from "react-icons/gi";
import AddMilestoneModal from "../../../components/Modals/AddMileStoneModal";


const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  loading: false,
  validate: false,
};

export default function ProjectDetails() {
  const [state, dispatch] = useReducer(Reducer, initState);
  const location = useLocation();
  const { user } = useSelector((state) => state.user);
  const imageRef = useRef();
  const [paymentToggle, setPaymentToggle] = useState("logs");
  const [bottomFlatingButtons, setBottomFlatingButtons] = useState(false);
  const [queryString] = useSearchParams();
  const navigate = useNavigate();
  const studentImgRef = useRef()
  const [dataReceived, setDataReceived] = useState(null);

  const [paymentloader, setPaymentLoader] = useState(false);

  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [admissiondata, setAdmissionData] = useState({});
  const [noteList, setNoteData] = useState([]);
  const [schedulePaymentList, setSchedulePaymentList] = useState([]);
  const [milestonesData, setMilestonesData] = useState([]);

  const [open, setOpen] = React.useState(false);
  const [editPaymentModal, setEditPaymentModal] = React.useState(false);
  const [addUpdateScheduleModal, setAddUpdateScheduleModal] =
    React.useState(false);
  const [image, setImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [paymentSlip, setPaymentSlipimage] = useState({});
  const [paymentId, setPaymentId] = useState("");
  const [certificateView, setcertificateView] = useState(null)
  const [paymentModalType, setPaymentModalType] = useState("")
  const [recordType, setRecordType] = useState("")
  const [noteVarity, setNoteVarity] = useState([])
  const [noteVarityObj, setNoteVarityObj] = useState(null)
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

  const { TOGGLE_ADD_NOTE_MODAL, TOGGLE_ADD_MILESTONE_MODAL, toggleForModal } = useGlobalStore();
  const hasPermissionFor = (moduleName) => {
    return user?.permissions?.some(
      (item) => item.id == moduleName && item.permission === "Yes"
    );
  }
  const handleNoteModalOpen = (id) => {
    setRecordType(id)
    if (id == 1) {
      toggleForModal('TOGGLE_ADD_NOTE_MODAL')
    } else if (id == 2) {
      toggleForModal('TOGGLE_ADD_MILESTONE_MODAL')

    } else {
      toggleForModal('TOGGLE_ADD_NOTE_MODAL')

    }
  }
  useEffect(() => {
    if (queryString.get("id")) {
      setDataReceived({ id: queryString.get("id") });
      // navigate('/user/payment-list', { replace: true })
    }
  }, [navigate, queryString]);

  useEffect(() => {
    if (dataReceived && user) {
      getAdmissionData();
      getNoteTypeMaster();
      getMilestones();
    }
  }, [dataReceived, user]);

  useEffect(() => {
    if (noteVarityObj && dataReceived?.id) {
      getNoteList();

    }
  }, [noteVarityObj])


  const getAdmissionData = async () => {
    const response = await getProjectdataById({
      projectId: queryString.get("id"),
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
  const getNoteTypeMaster = async () => {
    const response = await VarityOfNotes();
    if (response && response.data) {
      if (response.data.status === 200) {
        if (response?.data?.data.length > 0) {
          let filterValue;
          // console.log('hasPermissionFor(3)', hasPermissionFor(3))
          // if (user?.role == 'admin' || hasPermissionFor(1) || hasPermissionFor(2)) {
          //   filterValue = response?.data?.data.filter((it) => it?.title !== "College" && it?.title !== "Batch")
          // } else if (user?.role == 'admin-staff' && hasPermissionFor(3)) {
          //   filterValue = response?.data?.data.filter((it) => it?.title == "Placement" || it?.title == "Exam")
          // } else {
          //   filterValue = response?.data?.data.filter((it) => it?.title !== "College" && it?.title !== "Batch")
          // }
          // console.log('filterValue', filterValue)
          setNoteVarity(response?.data?.data);
          setNoteVarityObj(response?.data?.data?.length > 0 ? response?.data?.data[0] : null)

        }
      }
    } else {
      console.log("error");
    }
  };
  const getNoteList = async () => {
    const response = await GetProjectNoteList({
      project_id: queryString.get("id"),
    });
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
  const getMilestones = async () => {
    const response = await GetMilestonesData({
      admission_id: queryString.get("id"),
    });
    // console.log("response scheduled payment", response);
    if (response && response.data) {
      if (response.status === 200) {
        setMilestonesData(response?.data?.data);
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
    if (paymentModalType == "edit") {
      if (Number(formData.paymentAmount) > Number(formData.prevPaymentAmount)) {
        if (
          formData.paymentAmount >
          Number(admissiondata?.total_fees - admissiondata?.total_paid)
        ) {
          return ToastHot.error("Payble amount is greater then pending amount");
        }
      }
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
    if (paymentModalType == "edit") {
      newData.append("payment_id", paymentId);
    }
    newData.append("admission_id", admissiondata?.id);
    newData.append("payment", formData.paymentAmount);
    newData.append("payment_date", formData?.paymentDate);
    newData.append("payment_type", formData.paymentMode);
    newData.append("ref_id", formData.paymentRefNumber);
    if (image) {
      newData.append("payment_slip", image);
    }
    let response;
    if (paymentModalType == "add") {
      response = await AddPayment(newData);
    } else {
      response = await EditPayment(newData);
    }
    if (response && response.status === 200) {
      ToastHot.success("Payment successfull");
      imageRef.current.value = null;
      setPreviewImage(null);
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

  };
  const [updateLoader, setUpdateLoader] = useState(false)

  const uploadImageHandler = async (file) => {

    setUpdateLoader(true);
    let newData = new FormData();
    if (file) {
      newData.append("image", file);

    } else {
      return ToastHot.error("Choose a doc");
    }
    newData.append("admission_id", dataReceived?.id);
    newData.append("type", 'thumbnail');
    const response = await UploadImageStudent(newData);
    if (response && response.status === 200) {
      ToastHot.success("Successfully Updated");
      studentImgRef.current.value = null;
      getAdmissionData()
    } else {
      ToastHot.error("Something went wrong");
      setUpdateLoader(false);
    }

  };

  return (
    <>
      <Helmet>
        <title>Payment List</title>
      </Helmet>
      {TOGGLE_ADD_NOTE_MODAL && (
        <AddNoteModal
          from="project"
          admissionData={admissiondata}
          recordType={recordType}
          projectId={admissiondata?.id}
          getNote={getNoteList}
          calbackfunc={() => setBottomFlatingButtons(false)}
        />
      )}
      {
        TOGGLE_ADD_MILESTONE_MODAL && (
          <AddMilestoneModal
            admissionData={admissiondata}
            projectId={admissiondata?.id}
            recordType={recordType}
            calbackfunc={() => { setBottomFlatingButtons(false); getMilestones() }}
          />
        )
      }
      <div className="listingPages allAccountsPage">
        <div className=" admissionForm-wrapper-sec">
          <div class="payment-user-info-card">
            <div className="top-info">
              <figure>
                <figcaption>
                  <h3>{admissiondata?.name}</h3>
                  <ul className="label-with-value-lists">
                    <li className="w-100 flex-col align-start">
                      <label style={{ flex: '0 0 auto' }}>	Description :</label>
                      <p dangerouslySetInnerHTML={{ __html: admissiondata?.description }} />
                    </li>
                  </ul>
                </figcaption>
              </figure>
            </div>
            <div className="bottom-info">
              <ul className="label-with-value-lists">
                <li>
                  <label>Assign To :</label>
                </li>
                <li>
                  <div className="tag-type-s3">
                    {
                      admissiondata?.assignees?.map((item, index) => {
                        return (
                          <div className="tag-box" key={index}>
                            {item?.first_name + " " + item?.last_name}
                          </div>
                        )
                      })
                    }

                  </div>
                </li>
              </ul>
            </div>
          </div>
          <div className="common-tab-s2">
            {
              user?.role == "admin" || hasPermissionFor(1) ?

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
                </div> : null
            }
            {user?.roles?.Faculty != "user" && user?.role == "admin" || hasPermissionFor(1) ?
              <div className="common-tab-s2-col">
                <button
                  className={
                    paymentToggle == "Milestones"
                      ? "common-tab-s2-btn active"
                      : "common-tab-s2-btn"
                  }
                  onClick={() => setPaymentToggle("Milestones")}
                >
                  Milestones
                </button>
              </div> : null
            }
            {
              user?.role == "admin" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff")) ?

                <div className="common-tab-s2-col">
                  <button
                    className={
                      paymentToggle == "Files"
                        ? "common-tab-s2-btn active"
                        : "common-tab-s2-btn"
                    }
                    onClick={() => setPaymentToggle("Files")}
                  >
                    Files
                  </button>
                </div> : null}

          </div>

          <div className="left-right-log-content">
            <div className="left-content max-w-auto">
              {paymentToggle == "logs" && (
                <div className="col-12 col-md-12">
                  <div className="form-group-sec">

                    <div className="log-header">
                      <h3>Notes</h3>
                    </div>

                    <div className="log-body">
                      {/* <div className="theme-tab-s1">
                        {noteVarity?.length > 0 &&
                          noteVarity?.map((it, ind) => {
                            return (
                              <button type="button"
                                className={`theme-tab-s1-btn ${noteVarityObj?.id == it?.id ? 'active' : ''}`}
                                key={ind}
                                onClick={() => setNoteVarityObj(it)}
                              >{it?.title}</button>
                            )
                          }
                          )}
                      </div> */}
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
                                </div>
                              </div>
                              <p>{data?.note_master_title}</p>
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
              {paymentToggle == "Milestones" && (
                <>
                  <div className="admissionForm-sec">
                    <div className="custom-container">
                      <div className="admissionForm-wrapper">
                        <div className="history-tl-container">
                          <ul className="tl">
                            {
                              milestonesData?.length > 0 &&
                              milestonesData?.map((data, index) => (
                                <li className="tl-item" key={index} ng-repeat="item in retailer_history">
                                  <div className="timestamp">
                                    {data?.deadline}
                                    <br />
                                    <h4>₹ {data?.amount}</h4>
                                  </div>
                                  <div className="item-title">{data?.note_master?.title}</div>
                                  <div className="item-detail" dangerouslySetInnerHTML={{ __html: data?.description }} />

                                </li>
                              ))
                            }
                            {/* <li className="tl-item" ng-repeat="item in retailer_history">
                              <div className="timestamp">
                                3rd March 2015
                                <br /> 7:00 PM
                              </div>
                              <div className="item-title">Start from Shire</div>
                              <div className="item-detail">Don't forget the ring</div>
                            </li>
                            <li className="tl-item" ng-repeat="item in retailer_history">
                              <div className="timestamp">
                                19th March 2015
                                <br /> 3:00 PM
                              </div>
                              <div className="item-title">Kill some Orcs</div>
                              <div className="item-detail">Don't enter the caves!!</div>
                            </li>
                            <li className="tl-item" ng-repeat="item in retailer_history">
                              <div className="timestamp">
                                1st June 2015
                                <br /> 7:00 PM
                              </div>
                              <div className="item-title">Throw that goddamn ring in the lava</div>
                              <div className="item-detail">Also, throw that Gollum too</div>
                            </li> */}
                          </ul>
                        </div>

                      </div>
                    </div>
                  </div>
                </>
              )}
              {paymentToggle == "Files" && (
                <>
                  <div className="admissionForm-sec">
                    <div className="custom-container">
                      <div className="admissionForm-wrapper p-3">
                        {/* <div className="certificate-main">
                          <div className="certificate-lists">
                            <div className="certificate-col">
                              <div className="certificate-box">
                                <div className="certificate-type">
                                  <div className="theme-tab-s1 mb-0">
                                    <button type="button" className="theme-tab-s1-btn active">
                                      Internship
                                    </button>
                                    <button type="button" className="theme-tab-s1-btn ">
                                      Training
                                    </button>
                                    <button type="button" className="theme-tab-s1-btn ">
                                      Indutry Visit
                                    </button>
                                  </div>
                                  <button type="button" className="csutom-light-blue download-btn">
                                    Download
                                    <i className="fa fa-cloud-download" aria-hidden="true" />
                                  </button>
                                </div>
                                <div className="certificate-image">
                                  <img
                                    src="https://api.euphoriagenx.in/storage/certificate/17490316900.jpg"
                                    alt=""
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div> */}


                        <div className="files-grid-list">
                          <div className="grid-list-row">
                            <div className="grid-list-col">
                              <div className="grid-box">
                                <div className="grid-selector-check" id="multiDownload">
                                  <input
                                    type="checkbox"
                                    className="customChk-s1"
                                    id={422478}
                                    name="multiDownload"
                                    defaultValue="false"
                                  />
                                </div>
                                <div className="img-container cursor-pointer">
                                  <FiFileText />
                                </div>
                                <div className="text-container">
                                  <h5 className=" cursor-pointer">Word All Information_Kansas.doc</h5>
                                  <div className="textwaction">
                                    <h6>
                                      <img src="/images/microsoft-word-document-file 3.svg" alt="" />{" "}
                                      <span>7/2/2025</span>
                                    </h6>
                                    <div className="rg-aciton">
                                      <div className="dropdown">
                                        <button
                                          className="drpdn-btn"
                                          type="button"
                                          id="dropdownMenuButton1"
                                          data-bs-toggle="dropdown"
                                          aria-expanded="false"
                                        >
                                          <i className="material-icons">more_vert</i>
                                        </button>
                                        <ul
                                          className="dropdown-menu theme-dropdown"
                                          aria-labelledby="dropdownMenuButton1"
                                        >
                                          <li>
                                            <a className="dropdown-item">View File</a>
                                          </li>
                                          <li>
                                            <a className="dropdown-item">Download</a>
                                          </li>
                                          <li>
                                            <a id="removeFile" className="dropdown-item">
                                              Delete
                                            </a>
                                          </li>
                                        </ul>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="grid-list-col">
                              <div className="grid-box">
                                <div className="grid-selector-check" id="multiDownload">
                                  <input
                                    type="checkbox"
                                    className="customChk-s1"
                                    id={422478}
                                    name="multiDownload"
                                    defaultValue="false"
                                  />
                                </div>
                                <div className="img-container cursor-pointer">
                                  <FiFileText />
                                </div>
                                <div className="text-container">
                                  <h5 className=" cursor-pointer">Word All Information_Kansas.doc</h5>
                                  <div className="textwaction">
                                    <h6>
                                      <img src="/images/microsoft-word-document-file 3.svg" alt="" />{" "}
                                      <span>7/2/2025</span>
                                    </h6>
                                    <div className="rg-aciton">
                                      <div className="dropdown">
                                        <button
                                          className="drpdn-btn"
                                          type="button"
                                          id="dropdownMenuButton1"
                                          data-bs-toggle="dropdown"
                                          aria-expanded="false"
                                        >
                                          <i className="material-icons">more_vert</i>
                                        </button>
                                        <ul
                                          className="dropdown-menu theme-dropdown"
                                          aria-labelledby="dropdownMenuButton1"
                                        >
                                          <li>
                                            <a className="dropdown-item">View File</a>
                                          </li>
                                          <li>
                                            <a className="dropdown-item">Download</a>
                                          </li>
                                          <li>
                                            <a id="removeFile" className="dropdown-item">
                                              Delete
                                            </a>
                                          </li>
                                        </ul>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="grid-list-col">
                              <div className="grid-box">
                                <div className="grid-selector-check" id="multiDownload">
                                  <input
                                    type="checkbox"
                                    className="customChk-s1"
                                    id={422478}
                                    name="multiDownload"
                                    defaultValue="false"
                                  />
                                </div>
                                <div className="img-container cursor-pointer">
                                  <FiFileText />
                                </div>
                                <div className="text-container">
                                  <h5 className=" cursor-pointer">Word All Information_Kansas.doc</h5>
                                  <div className="textwaction">
                                    <h6>
                                      <img src="/images/microsoft-word-document-file 3.svg" alt="" />{" "}
                                      <span>7/2/2025</span>
                                    </h6>
                                    <div className="rg-aciton">
                                      <div className="dropdown">
                                        <button
                                          className="drpdn-btn"
                                          type="button"
                                          id="dropdownMenuButton1"
                                          data-bs-toggle="dropdown"
                                          aria-expanded="false"
                                        >
                                          <i className="material-icons">more_vert</i>
                                        </button>
                                        <ul
                                          className="dropdown-menu theme-dropdown"
                                          aria-labelledby="dropdownMenuButton1"
                                        >
                                          <li>
                                            <a className="dropdown-item">View File</a>
                                          </li>
                                          <li>
                                            <a className="dropdown-item">Download</a>
                                          </li>
                                          <li>
                                            <a id="removeFile" className="dropdown-item">
                                              Delete
                                            </a>
                                          </li>
                                        </ul>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="grid-list-col">
                              <div className="grid-box">
                                <div className="grid-selector-check" id="multiDownload">
                                  <input
                                    type="checkbox"
                                    className="customChk-s1"
                                    id={422478}
                                    name="multiDownload"
                                    defaultValue="false"
                                  />
                                </div>
                                <div className="img-container cursor-pointer">
                                  <FiFileText />
                                </div>
                                <div className="text-container">
                                  <h5 className=" cursor-pointer">Word All Information_Kansas.doc</h5>
                                  <div className="textwaction">
                                    <h6>
                                      <img src="/images/microsoft-word-document-file 3.svg" alt="" />{" "}
                                      <span>7/2/2025</span>
                                    </h6>
                                    <div className="rg-aciton">
                                      <div className="dropdown">
                                        <button
                                          className="drpdn-btn"
                                          type="button"
                                          id="dropdownMenuButton1"
                                          data-bs-toggle="dropdown"
                                          aria-expanded="false"
                                        >
                                          <i className="material-icons">more_vert</i>
                                        </button>
                                        <ul
                                          className="dropdown-menu theme-dropdown"
                                          aria-labelledby="dropdownMenuButton1"
                                        >
                                          <li>
                                            <a className="dropdown-item">View File</a>
                                          </li>
                                          <li>
                                            <a className="dropdown-item">Download</a>
                                          </li>
                                          <li>
                                            <a id="removeFile" className="dropdown-item">
                                              Delete
                                            </a>
                                          </li>
                                        </ul>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="grid-list-col">
                              <div className="grid-box">
                                <div className="grid-selector-check" id="multiDownload">
                                  <input
                                    type="checkbox"
                                    className="customChk-s1"
                                    id={422478}
                                    name="multiDownload"
                                    defaultValue="false"
                                  />
                                </div>
                                <div className="img-container cursor-pointer">
                                  <FiFileText />
                                </div>
                                <div className="text-container">
                                  <h5 className=" cursor-pointer">Word All Information_Kansas.doc</h5>
                                  <div className="textwaction">
                                    <h6>
                                      <img src="/images/microsoft-word-document-file 3.svg" alt="" />{" "}
                                      <span>7/2/2025</span>
                                    </h6>
                                    <div className="rg-aciton">
                                      <div className="dropdown">
                                        <button
                                          className="drpdn-btn"
                                          type="button"
                                          id="dropdownMenuButton1"
                                          data-bs-toggle="dropdown"
                                          aria-expanded="false"
                                        >
                                          <i className="material-icons">more_vert</i>
                                        </button>
                                        <ul
                                          className="dropdown-menu theme-dropdown"
                                          aria-labelledby="dropdownMenuButton1"
                                        >
                                          <li>
                                            <a className="dropdown-item">View File</a>
                                          </li>
                                          <li>
                                            <a className="dropdown-item">Download</a>
                                          </li>
                                          <li>
                                            <a id="removeFile" className="dropdown-item">
                                              Delete
                                            </a>
                                          </li>
                                        </ul>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="grid-list-col">
                              <div className="grid-box">
                                <div className="grid-selector-check" id="multiDownload">
                                  <input
                                    type="checkbox"
                                    className="customChk-s1"
                                    id={422478}
                                    name="multiDownload"
                                    defaultValue="false"
                                  />
                                </div>
                                <div className="img-container cursor-pointer">
                                  <FiFileText />
                                </div>
                                <div className="text-container">
                                  <h5 className=" cursor-pointer">Word All Information_Kansas.doc</h5>
                                  <div className="textwaction">
                                    <h6>
                                      <img src="/images/microsoft-word-document-file 3.svg" alt="" />{" "}
                                      <span>7/2/2025</span>
                                    </h6>
                                    <div className="rg-aciton">
                                      <div className="dropdown">
                                        <button
                                          className="drpdn-btn"
                                          type="button"
                                          id="dropdownMenuButton1"
                                          data-bs-toggle="dropdown"
                                          aria-expanded="false"
                                        >
                                          <i className="material-icons">more_vert</i>
                                        </button>
                                        <ul
                                          className="dropdown-menu theme-dropdown"
                                          aria-labelledby="dropdownMenuButton1"
                                        >
                                          <li>
                                            <a className="dropdown-item">View File</a>
                                          </li>
                                          <li>
                                            <a className="dropdown-item">Download</a>
                                          </li>
                                          <li>
                                            <a id="removeFile" className="dropdown-item">
                                              Delete
                                            </a>
                                          </li>
                                        </ul>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="grid-list-col">
                              <div className="grid-box">
                                <div className="grid-selector-check" id="multiDownload">
                                  <input
                                    type="checkbox"
                                    className="customChk-s1"
                                    id={422478}
                                    name="multiDownload"
                                    defaultValue="false"
                                  />
                                </div>
                                <div className="img-container cursor-pointer">
                                  <FiFileText />
                                </div>
                                <div className="text-container">
                                  <h5 className=" cursor-pointer">Word All Information_Kansas.doc</h5>
                                  <div className="textwaction">
                                    <h6>
                                      <img src="/images/microsoft-word-document-file 3.svg" alt="" />{" "}
                                      <span>7/2/2025</span>
                                    </h6>
                                    <div className="rg-aciton">
                                      <div className="dropdown">
                                        <button
                                          className="drpdn-btn"
                                          type="button"
                                          id="dropdownMenuButton1"
                                          data-bs-toggle="dropdown"
                                          aria-expanded="false"
                                        >
                                          <i className="material-icons">more_vert</i>
                                        </button>
                                        <ul
                                          className="dropdown-menu theme-dropdown"
                                          aria-labelledby="dropdownMenuButton1"
                                        >
                                          <li>
                                            <a className="dropdown-item">View File</a>
                                          </li>
                                          <li>
                                            <a className="dropdown-item">Download</a>
                                          </li>
                                          <li>
                                            <a id="removeFile" className="dropdown-item">
                                              Delete
                                            </a>
                                          </li>
                                        </ul>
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
                  </div>
                </>
              )}

            </div>

          </div>

        </div>
      </div>


      {/* ============== start: bottom-flating-buttons ============== */}
      <div className={bottomFlatingButtons ? "bottom-flating-buttons active" : "bottom-flating-buttons"}>
        <ul className={bottomFlatingButtons ? "add-button-action-lists show" : "add-button-action-lists"}>
          {
            noteVarity?.length > 0 &&
            noteVarity.map((it, ind) => {
              return (
                <li className="l2 w115px" key={ind}>
                  <a id="e-note" className="cursor-pointer" onClick={() => handleNoteModalOpen(it?.id)}>
                    <span>{it?.title}</span>
                    <div className="icon-container">
                      <img src="../../../images/note-floating-icon.svg" />
                    </div>
                  </a>
                </li>
              )
            })
          }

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
          <button className="themeBtn" type="submit" onClick={makePaymentHandler} autoFocus>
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
