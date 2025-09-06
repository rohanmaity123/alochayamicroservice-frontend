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
import { Alert, Avatar, Button, Divider } from "@mui/material";
import { IoCameraOutline } from "react-icons/io5";
import {
  Tooltip
} from "@mui/material";
import {
  AddPayment,
  DeleteAdmissionFormHandler,
  DeleteSeminarFormHandler,
  downLoadAdmissionFormData,
  EditPayment,
  getAdmissionFormData,
  GetAllSchedulePayment,
  GetCollegeChartData,
  GetCollegeNoteList,
  getCollegeSingleData,
  GetNoteList,
  GetPayment,
  GetSalesChartData,
  GetSeminarList,
  ScheduledPaymentAdd,
  UpdateCv,
  UploadImageStudent,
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
import { PlusOneSharp } from "@mui/icons-material";
import { FaPlus } from "react-icons/fa6";
import { HiDotsVertical } from "react-icons/hi";
import { FaCaretDown } from "react-icons/fa6";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import BarChartComponent from "../../../components/BarchartComp";
import CollegeBarChartComponent from "../../../components/CollegeBarchartComp";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  loading: false,
  validate: false,
  salesChartData: [],
};
const statusOption = [
  { label: "Active", value: 1 },
  { label: "Upcomming", value: 2 },
  { label: "Completed", value: 3 },
  { label: "Cancelled", value: 4 },
];
export default function CollegeDetails() {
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
      getFilterWithPaginationList();
      // navigate('/user/payment-list', { replace: true })
    }
  }, [navigate, queryString]);

  const handleChange = (event, value) => {
    setPage(value);
  };
  useEffect(() => {
    if (dataReceived) {
      getAdmissionData();
      getNoteList();
    }
  }, [dataReceived]);
  useEffect(() => {
    getChartListData();
  }, [startDate, endDate]);

  const getChartListData = async () => {
    const response = await GetCollegeChartData({ collegeId: queryString.get("id"), startDate: startDate ? moment(startDate).format('YYYY-MM-DD') : "", endDate: endDate ? moment(endDate).format('YYYY-MM-DD') : "" });
    if (response && response.data) {
      if (response.data.status === 200) {
        dispatch({
          type: "SETDATA",
          payload: {
            name: "salesChartData",
            value: response.data.data,
          },
        });
      }
    } else {
      console.log("error");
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
  const getAdmissionData = async () => {
    const response = await getCollegeSingleData({
      id: dataReceived?.id,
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
    const response = await GetCollegeNoteList({ college_id: dataReceived?.id });
    if (response && response.data) {
      if (response.data.status === 200) {
        setNoteData(response?.data?.data);
      } else {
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
      form_date: "",
      to_date: "",
      facultyId: '',
      semesterId: '',
      streamId: '',
      collegeId: queryString.get("id") || "",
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


  return (
    <>
      <Helmet>
        <title>Payment List</title>
      </Helmet>
      {TOGGLE_ADD_NOTE_MODAL && (
        <AddNoteModal
          from="college"
          collegeId={dataReceived?.id}
          admissionData={admissiondata}
          recordType={"3"}
          getNote={getNoteList}
          calbackfunc={() => setBottomFlatingButtons(false)}
        />
      )}
      <div className="listingPages allAccountsPage">
        <div className=" admissionForm-wrapper-sec">
          <div class="payment-user-info-card">
            <div className="top-info">
              <figure>
                <div className="user-image">
                  <img src="/images/default-user-img.svg" alt="" />
                </div>
                <figcaption>

                  <div className="h3-with-upload-btn">
                    <h3>{admissiondata?.name}</h3>
                    {/* <button className="upload-icon-btn" >
                      <input type="file" />
                      <CameraAltOutlined />
                      </button> */}
                  </div>
                  <ul className="label-with-value-lists">
                    <li className="w-100">
                      <label>Short Name :{admissiondata?.short_name}</label>
                      <p></p>
                    </li>
                    <li className="w-100">
                      <label>Address :</label>
                      <p>{admissiondata?.address}</p>
                    </li>

                  </ul>
                </figcaption>
              </figure>
              <div class="right">
                {user?.role == "admin" || ((hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff"))) ? (

                  <button className="themeBtn" onClick={() => navigate('/user/seminar-add?collegeId=' + dataReceived?.id)}>
                    <FaPlus />Add Activity
                  </button>) : null}
              </div>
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
                    paymentToggle == "details"
                      ? "common-tab-s2-btn active"
                      : "common-tab-s2-btn"
                  }
                  onClick={() => setPaymentToggle("details")}
                >
                  Activity
                </button>
              </div> : null
            }
          </div>

          <div className={paymentToggle == "logs" ? "left-right-log-content w-50-50" : "left-right-log-content w-100"}>
            <div className="left-content responsive-order2">
              {paymentToggle == "logs" && (
                <div className="col-12 col-md-12">
                  <div className="form-group-sec">

                    <div className="log-header">
                      <h3>Notes</h3>
                    </div>
                    <div className="log-body">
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
              {paymentToggle == "details" && (
                <>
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
                            <th>Staus</th>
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
                                  data-th="Date"
                                  className="sticky w160px"
                                // style={{ left: "calc(80px + 160px)" }}
                                >
                                  {/* {listing?.date
                          ? moment(listing?.date).format("MM/DD/YYYY")
                          : "-"}{" "} */}
                                  {listing?.date}
                                </td>
                                <td className="sticky w160px" data-th="Time">
                                  {listing?.time}
                                </td>
                                <td className="w320px" data-th="Type">
                                  {listing?.type?.name || "-"}
                                </td>

                                <td data-th="College" className="w320px">
                                  {listing?.college?.name}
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
                                <td data-th="Staus" className="w200px">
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
                                              navigate("/user/edit-seminar", {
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
                              <Link to="/user/seminar-add" className="themeBtn">
                                Add Seminar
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
                </>
              )}
            </div>
            {paymentToggle == "logs" &&
              <div className="right-content responsive-visible responsive-order1">
                <div className="layout-chart-box h-auto">
                  <CollegeBarChartComponent data={state.salesChartData} setStartDate={setStartDate} setEndDate={setEndDate} />
                </div>
              </div>}
          </div>

        </div>
      </div>


      {/* ============== start: bottom-flating-buttons ============== */}
      <div className={bottomFlatingButtons ? "bottom-flating-buttons active" : "bottom-flating-buttons"}>
        <ul className={bottomFlatingButtons ? "add-button-action-lists show" : "add-button-action-lists"}>

          <li className="l2 w115px">
            <a id="e-note" className="cursor-pointer" onClick={handleNoteModalOpen}>
              <span>Take Notes</span>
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
    </>
  );
}
