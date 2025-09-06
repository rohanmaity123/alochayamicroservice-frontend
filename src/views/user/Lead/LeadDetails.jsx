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
  getLeadDetails,
  GetLeadNoteList,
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
import AddLeadModal from "../../../components/Modals/AddLeadNoteModal";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  loading: false,
  validate: false,
};

export default function LeadDetails() {
  const [state, dispatch] = useReducer(Reducer, initState);
  const location = useLocation();
  const imageRef = useRef();
  const [paymentToggle, setPaymentToggle] = useState("logs");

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
  const [bottomFlatingButtons, setBottomFlatingButtons] = useState(false);

  const { TOGGLE_ADD_LEAD_NOTE_MODAL, toggleForModal } = useGlobalStore();

  const handleNoteModalOpen = () => {
    toggleForModal('TOGGLE_ADD_LEAD_NOTE_MODAL')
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
    }
  }, [dataReceived]);

  const getAdmissionData = async () => {
    const response = await getLeadDetails({
      leadId: dataReceived?.id,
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
    const response = await GetLeadNoteList({ leadId: dataReceived?.id });
    if (response && response.data) {
      if (response.data.status === 200) {
        setNoteData(response?.data?.data);
      } else {
      }
    } else {
      console.log("error");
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
  const handleChange = (event, value) => {
    setPage(value);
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

  return (
    <>
      <Helmet>
        <title>Payment List</title>
      </Helmet>
      {TOGGLE_ADD_LEAD_NOTE_MODAL && (
        <AddLeadModal admissionData={admissiondata} getNote={getNoteList} />
      )}
      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">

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

                <Link to={"/user/leads"} className="themeBtn">
                  Back To Form
                </Link>
              </div>
            </div>
            {paymentToggle == "logs" && (
              <>
                <div className="listingMain custom_min_height payment_details_listing">
                  <div className="row">
                    <div className="col-12 col-md-12">
                      <div className="form-group-sec">
                        <div className="form-group-title">
                          <h3>Leads</h3>
                        </div>
                        <Divider
                          sx={{ marginBottom: 2, backgroundColor: "#ced4da" }}
                        />

                      </div>
                    </div>
                  </div>
                  {state.loading && <LoadingScreen />}
                  <div className="customTable allaccountsTable table-responsive scrollbox">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Sl No</th>
                          <th>Stream</th>
                          <th>College</th>
                          <th>Year</th>
                          <th>Year of Passout</th>
                          <th>Session</th>
                          <th className="text-center">Lead Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {admissiondata?.lead_details &&
                          admissiondata?.lead_details?.length > 0 &&
                          admissiondata?.lead_details?.map((listing, index) => (
                            <tr>
                              <td className="w200px prewrap-text" data-th="Sl No">
                                {index + 1}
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
                                <div className={listing?.is_duplicate == 0 ? "tag-type-s2 ongoing" : "tag-type-s2 pending"}>
                                  <div className="tagbox">
                                    {listing?.is_duplicate == 0 ? 'normal' : 'duplicate'}
                                  </div>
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
                </div>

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
                                  <span className="note-title">Next Follow Up Date - {data?.next_follow_up_date}</span>
                                  <br />
                                  <span className="note-title">Status - {data?.note_details?.title}</span>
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
    </>
  );
}
