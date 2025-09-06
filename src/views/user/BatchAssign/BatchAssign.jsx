import React, { useState, useEffect, useReducer, useCallback } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot, { toast } from "react-hot-toast";
import Select from "react-select";
import { confirmAlert } from "react-confirm-alert"; // Import
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import Reducer from "../../../services/Reducer";
import { AssignBatchToTeamMember, AssignLeads, CampusNotReadyStudent, CampusReadyStudent, CompleteBatchDetailsHandler, DeleteBatchHandler, EditBatchDetailsHandler, ExportBatchList, GetBatchList, } from "../../../actions/mainAction";
import { FiArrowRight } from "react-icons/fi";
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline';
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import { Box, Button, Grid, Menu, MenuItem } from "@mui/material";
import { HiDotsVertical } from "react-icons/hi";
import { Dialog, DialogActions, DialogContent, DialogTitle, } from "@mui/material";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import BeenhereOutlinedIcon from "@mui/icons-material/BeenhereOutlined";
import { RiCloseLargeFill } from "react-icons/ri";
import { useSelector } from "react-redux";
import moment from "moment";
import { GetStafList } from "../../../actions/authAction";
import Loader from "../../../utils/Loader";
import {
  Tooltip
} from "@mui/material";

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
import { FaBuilding, FaRegAddressCard } from "react-icons/fa";
import { GrCertificate } from "react-icons/gr";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  StudentOfBatch: "",
  TotalAmountOfBatch: "",
  TotalPendingOfBatch: "",
  TotalPaidOfBatch: "",
  loading: false,
  validate: false,
};

const statusList = [
  {
    label: "All",
    value: "All",
  },
  {
    label: "Active",
    value: "Active",
  },
  {
    label: "Pause",
    value: "Pause",
  },
  {
    label: "Upcoming",
    value: "Upcoming",
  },
  {
    label: "Completed",
    value: "completed",
  },
  {
    label: "Deleted",
    value: "delete",
  },
];

export default function BatchIdList() {
  const [state, dispatch] = useReducer(Reducer, initState);

  const navigator = useNavigate();
  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
  const [batchType, setBatchType] = useState("");
  const [assignModal, setAssignModal] = useState(false);
  const [staffList, setStaffList] = useState([]);
  const [assignLoader, setAssignLoader] = useState(false);
  const [assignId, setAssignId] = useState([]);
  const [status, setStatus] = useState("");
  const { user } = useSelector((state) => state.user);

  const handleChange = (event, value) => {
    setPage(value);
  };
  const [transferToModal, setTransferToModal] = useState(false);
  const [editBatchDetails, setEditBatchDetails] = useState(false);
  const [completeBatchDetails, setCompleteBatchDetails] = useState(false);

  const [formdata, setFormdata] = useState({ batch_id: "", start_date: "", status: "", batch_type: "", });
  const [endDate, setEndDate] = useState("");
  const [editId, setEditId] = useState("");

  const getFilterWithPaginationList = useCallback(async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetBatchList(50, page, state.searchTerm, batchType, status);
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({ type: "SETDATA", payload: { name: "SubscriptionsList", value: response.data.data }, });
        dispatch({ type: "SETDATA", payload: { name: "total_fees", value: response.data?.total_fees }, });
        dispatch({ type: "SETDATA", payload: { name: "total_paid", value: response.data?.total_paid }, });
        dispatch({ type: "SETDATA", payload: { name: "total_payment_payment", value: response.data?.total_payment_payment, }, });
        dispatch({ type: "SETDATA", payload: { name: "StudentOfBatch", value: response?.data?.total_count, }, });
      } else {
        dispatch({ type: "LOAD", payload: false });
        dispatch({ type: "SETDATA", payload: { name: "SubscriptionsList", value: [] }, });
        dispatch({ type: "SETDATA", payload: { name: "StudentOfBatch", value: 0 }, });
        dispatch({ type: "SETDATA", payload: { name: "total_fees", value: 0 }, });
        dispatch({ type: "SETDATA", payload: { name: "total_paid", value: 0 }, });
        dispatch({ type: "SETDATA", payload: { name: "total_payment_payment", value: 0 }, });
      }
    } else {
      dispatch({ type: "LOAD", payload: false });
      ToastHot.error("Something went wrong");
    }
  }, [batchType, page, state.searchTerm, status]);

  const exportBatchDetails = () => {
    ExportBatchList(10, page, state.searchTerm, batchType, status).then((response) => {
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

  useEffect(() => {
    getFilterWithPaginationList();
  }, [page, state.searchTerm, batchType, status, getFilterWithPaginationList]);

  const popUpForConfirmation = (index, deletedData, type) => {
    confirmAlert({
      customUI: ({ onClose }) => (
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
              this batch ?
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
      )
    });
  };
  useEffect(() => {
    getStaffList();
  }, []);
  const hasPermissionFor = (moduleName) => {
    return user?.permissions?.some(
      (item) => item.id === moduleName && item.permission === "Yes"
    );
  };
  const getStaffList = async () => {
    const response = await GetStafList({ searchTerm: "", page: 1, limit: 1000 });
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
  const assignHandler = async () => {
    if (assignId.length === 0) {
      return toast.error("select assign staff");
    }
    setAssignLoader(true);
    const response = await AssignBatchToTeamMember({
      "batch_id": editId,
      "created_for": assignId
    });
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
  const deleteContact = async (index, deletedData) => {
    let delId = deletedData.id;
    let newData = new FormData();
    newData.append("id", delId);
    const response = await DeleteBatchHandler(newData);
    if (response && response.status === 200) {
      ToastHot.success("Batch ID has been successfully deleted.");
      getFilterWithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };

  const handleCompleteBatchDetails = async () => {
    const response = await CompleteBatchDetailsHandler({ id: editId, end_date: endDate, });
    if (response && response.status === 200) {
      ToastHot.success("Batch  Completed.");
      setCompleteBatchDetails(false);
      getFilterWithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };

  const handleEditBatch = async () => {
    const response = await EditBatchDetailsHandler({ ...formdata, id: editId });
    if (response && response.status === 200) {
      ToastHot.success("Batch  has been successfully edited.");
      setEditBatchDetails(false);
      getFilterWithPaginationList();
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
    const { value } = e.target;
    dispatch({ type: "SETDATA", payload: { name: "searchTerm", value: decodeURI(value) }, });
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const optimizedVersion = useCallback(debounce(handleChangeSearch), []);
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
      "admission_id": "",
      "batch_id": listing?.id,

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
      "admission_id": "",
      "batch_id": listing?.id,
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
  const handleGoToNext = (listing) => {
    if (user?.role == "admin" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff"))) {
      return `/user/single-batch?id=${listing?.id}`
    } else {
      return `/user/batch-details?id=${listing?.id}`

    }
  }
  return (
    <>
      <Helmet>
        <title>Batch Id</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Batch Details</h3>
            <div className="left-actions flex-auto onlyfor-responsive">
              <button onClick={() => exportBatchDetails()} className="themeBtn gap-1 responsive-icon-btn">
                <span className="btnIcon"><DownloadForOfflineIcon /></span> <span className="btnText">Export Batch</span>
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
                }} arrow title={"Export Batch"} >
                  <div className="tooltip-overlay-for-responsive"></div>
                </Tooltip>
              </button>
              <Link to="/user/add-batch" className="themeBtn responsive-icon-btn">
                <span className="btnIcon"><i className="material-icons">add</i></span> <span className="btnText">Add New</span>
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
                }} arrow title={"Add New"} >
                  <div className="tooltip-overlay-for-responsive"></div>
                </Tooltip>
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
            <div className="rightInner responsive-nowrap">
              <div className="form-group w200px">
                <Select
                  defaultValue={status}
                  name="status"
                  options={statusList}
                  className="basic-multi-select"
                  classNamePrefix="select"
                  getOptionLabel={(e) => (
                    <span className={e.value === "delete" ? "delete-item" : ""}>
                      {e.label}
                    </span>
                  )}
                  onChange={(item) => {
                    setStatus(item?.value);
                  }}
                />
              </div>
              <div className="form-group w200px">
                <select
                  className="form-control"
                  value={batchType}
                  onChange={(e) => setBatchType(e.target.value)}
                >
                  <option value="">All</option>
                  <option value="Job">Job Batch</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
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
              {user?.roles?.Faculty != "user" &&
                <>
                  <button onClick={() => exportBatchDetails()} className="themeBtn gap-1 onlyfor-desktop">
                    <DownloadForOfflineIcon /> Export Batch
                  </button>
                  <Link to="/user/add-batch" className="themeBtn onlyfor-desktop">
                    <i className="material-icons">add</i>Add New
                  </Link>
                </>
              }
            </div>
          </div>
        </div>
        <div className="admission_thumb_row">
          {(user?.role == "admin" ||
            (user?.roles?.Admission && user?.roles?.Admission == "admin")) ? (
            <>
              <div className="admission_thumb_col">
                <div className="box">
                  <div className="left_block">
                    <p>Total Fees</p>
                    <h2>{state.total_fees}</h2>
                  </div>
                  <div className="right_block">
                    <div className="icon_block">
                      <DashboardOutlinedIcon />
                    </div>
                  </div>
                </div>
              </div>
              <div className="admission_thumb_col">
                <div className="box">
                  <div className="left_block">
                    <p>Total Paid</p>
                    <h2>{state.total_paid}</h2>
                  </div>
                  <div className="right_block">
                    <div className="icon_block">
                      <PaidOutlinedIcon />
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : null
          }
          {user?.role == "admin" ||
            (user?.roles?.Admission && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff")) ? (
            <div className="admission_thumb_col">
              <div className="box">
                <div className="left_block">
                  <p>Pending Payment</p>
                  <h2>{state.total_payment_payment}</h2>
                </div>
                <div className="right_block">
                  <div className="icon_block">
                    <BeenhereOutlinedIcon />
                  </div>
                </div>
              </div>
            </div>
          ) : null
          }
        </div>
        <div className="listingMain">
          {state.loading && <LoadingScreen />}
          <div className="customTable allaccountsTable table-responsive scrollbox">
            <table className="table">
              <thead>
                <tr>
                  <th>Sl No</th>
                  <th>Batch Id</th>
                  <th>Batch Type</th>
                  <th>Number of Students </th>
                  <th>Start date</th>
                  <th>End date</th>
                  {user?.roles?.Faculty != "user" &&
                    <>
                      <th>Total Amount</th>
                      <th>Total Paid</th>
                      <th>Pending Payment</th>
                    </>
                  }

                  <th>Batch Running</th>
                  <th>Batch Running Status</th>
                  <th>Assign To</th>
                  <th className="text-center">Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {
                  state.SubscriptionsList && state.SubscriptionsList.length > 0 &&
                  state.SubscriptionsList.map((listing, index) => {
                    const batchRunningDayCount = moment().diff(moment(listing?.start_date), 'days');
                    return (

                      <tr key={index}>
                        <td className="w200px prewrap-text" data-th="Sl No">
                          {index + 1}
                        </td>
                        {/* <td data-th="Batch ID" className=" w320px" ><a style={{ cursor: "pointer" }} onClick={() => navigator(`/user/alladmission-list?batchId=${listing?.id}`)}>{listing?.batch_id}</a></td> */}
                        <td data-th="Batch ID" className=" w320px">
                          <Link className="link-with-icon" target="_blank" to={handleGoToNext(listing)}>
                            <div className="link-text">{listing?.batch_id}</div>
                            <div className="icon">
                              <FiArrowRight />
                            </div>
                          </Link>
                        </td>
                        <td data-th="Batch Type" className=" w320px">
                          {listing?.batch_type}
                        </td>
                        <td data-th="Number of Students" className=" w320px">
                          {listing?.student_count}
                        </td>
                        <td data-th="Start date" className=" w320px">
                          {listing?.start_date ? moment(listing?.start_date).format('Do MMMM YYYY') : "Not Started"}
                        </td>
                        <td data-th="End date" className=" w320px">
                          {listing?.end_date ? moment(listing?.end_date).format('Do MMMM YYYY') : "Not Ended"}
                        </td>
                        {user?.roles?.Faculty != "user" &&
                          <>
                            <td data-th="Total Amount" className=" w320px">
                              {user?.role == "admin" ||
                                (user?.roles?.Admission && user?.roles?.Admission == "admin-staff" && batchRunningDayCount > 60 && listing?.batch_type === "Job") ?
                                listing?.student_total_amount : '******'
                              }
                            </td>
                            <td data-th="Total Paid" className=" w320px">
                              {user?.role == "admin" ||
                                (user?.roles?.Admission && user?.roles?.Admission == "admin-staff" && batchRunningDayCount > 60 && listing?.batch_type === "Job") ?
                                listing?.student_total_paid : '******'
                              }

                            </td>
                            <td data-th="Pending Payment" className=" w320px">
                              {listing?.student_pending_payment}
                            </td>
                          </>
                        }


                        <td data-th="Batch Running">
                          {batchRunningDayCount > 0 ? `${batchRunningDayCount} days` : "Not Started"}
                        </td>
                        <td data-th="Batch Running Status">
                          {batchRunningDayCount > 0 && (
                            (listing?.batch_type === "Job" && batchRunningDayCount >= 120) ||
                              (listing?.batch_type === "Internship" && batchRunningDayCount >= 60) ? (
                              <div className="tag-type-s2 inactive">
                                <div className="tagbox">*Extreamly take care</div>
                              </div>
                            ) : (
                              (listing?.batch_type === "Job" && batchRunningDayCount >= 90) ||
                                (listing?.batch_type === "Internship" && batchRunningDayCount >= 45) ? (
                                <div className="tag-type-s2 pending">
                                  <div className="tagbox">*Take care</div></div>
                              ) : null
                            )
                          )}

                        </td>
                        <td data-th="Assign To" className="wf320px">
                          <div className="tag-type-s1">
                            {listing?.created_for && listing?.created_for.length > 0 ? listing?.created_for?.map((it, index) => {
                              return (
                                <div className="tag-box" key={index}>{`${it?.created_for?.first_name} ${it?.created_for?.last_name}`}</div>
                              )
                            }) : "Not Assigned"}
                          </div>
                        </td>
                        <td data-th="Status">
                          {/* active
inactive
pending */}
                          <div className={`tag-type-s2 ${listing?.status ? 'active' : ""}`}>
                            <div className="tagbox">
                              {listing?.status}
                            </div>
                          </div>
                        </td>
                        <td className="actionTd" data-th="Action">
                          <Box display={'flex'} gap={1} alignItems={'center'} justifyContent={'flex-end'}>

                            <Box display={'flex'} gap={1}>
                              {
                                listing?.batch_type == "Job" &&
                                <>
                                  {listing?.campus_status == "Completed" ?
                                    <div className="tag-type-s2 active">
                                      <div className="tagbox circle"><FaBuilding fontSize={20} /></div>
                                    </div>
                                    : listing?.campus_status == "In-Progress" ?
                                      <div className="tag-type-s2 pending">
                                        <div className="tagbox circle"><FaBuilding fontSize={20} /></div>
                                      </div> :
                                      <div className="tag-type-s2 inactive">
                                        <div className="tagbox circle"><FaBuilding fontSize={20} /></div>
                                      </div>
                                  }
                                </>
                              }
                              {
                                listing?.id_card_status == "Completed" ?

                                  <div className="tag-type-s2 active">
                                    <div className="tagbox circle"><FaRegAddressCard fontSize={20} /></div>
                                  </div>
                                  : listing?.id_card_status == "In-Progress" ?
                                    <div className="tag-type-s2 pending">
                                      <div className="tagbox circle"><FaRegAddressCard fontSize={20} /></div>
                                    </div>
                                    : <div className="tag-type-s2 inactive">
                                      <div className="tagbox circle"><FaRegAddressCard fontSize={20} /></div>
                                    </div>
                              }
                              {
                                listing?.certificate_status == "Completed" ?
                                  <div className="tag-type-s2 active">
                                    <div className="tagbox circle"><GrCertificate fontSize={20} /></div>
                                  </div>
                                  : listing?.certificate_status == "In-Progress" ?
                                    <div className="tag-type-s2 pending">
                                      <div className="tagbox circle"><GrCertificate fontSize={20} /></div>
                                    </div>
                                    : <div className="tag-type-s2 inactive">
                                      <div className="tagbox circle"><GrCertificate fontSize={20} /></div>
                                    </div>
                              }
                            </Box>
                            <PopupState variant="popover" popupId="demo-popup-menu">
                              {(popupState) => (
                                <div className="more-dropdown">
                                  <Button type="button" className="icon-btn" {...bindTrigger(popupState)}>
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
                                    {
                                      hasPermissionFor(8) && !hasPermissionFor(1) ?
                                        <MenuItem
                                          onClick={() => navigator(`/user/take-attendance?id=${listing?.id}`, {
                                            state: listing,
                                          })}
                                        >
                                          <Box className="icon-container"><MdOutlineRemoveRedEye color="var(--primary-color)" /></Box>
                                          <Box className="text-container">
                                            View Attendance
                                          </Box>
                                        </MenuItem>
                                        :
                                        <>
                                          <MenuItem onClick={() => navigator(handleGoToNext(listing), { state: { batchId: listing?.id, batchName: listing?.batch_id, }, })}>
                                            <Box className="icon-container"><MdOutlineRemoveRedEye color="var(--primary-color)" /></Box>
                                            <Box className="text-container">
                                              View Details
                                            </Box>
                                          </MenuItem>
                                          <MenuItem
                                            onClick={() => {
                                              popupState.close();
                                              setEditBatchDetails("true");
                                              setEditId(listing?.id);
                                              setFormdata((prev) => ({
                                                ...prev,
                                                start_date: listing?.start_date,
                                                status: listing?.status,
                                                batch_type: listing?.batch_type,
                                                batch_id: listing?.batch_id,
                                              }));
                                            }}
                                          >
                                            <Box className="icon-container"><CiEdit color="var(--primary-color)" /></Box>
                                            <Box className="text-container">
                                              Edit Batch Details
                                            </Box>
                                          </MenuItem>
                                          <MenuItem
                                            onClick={() => {
                                              popupState.close();
                                              setAssignModal(true);
                                              setEditId(listing?.id);

                                            }}
                                          >
                                            <Box className="icon-container"><MdAssignmentAdd color="var(--primary-color)" /></Box>
                                            <Box className="text-container">
                                              Assign Batch
                                            </Box>
                                          </MenuItem>
                                          <MenuItem
                                            onClick={() => navigator(`/user/take-attendance?id=${listing?.id}`, {
                                              state: listing,
                                            })}
                                          >
                                            <Box className="icon-container"><MdOutlineRemoveRedEye color="var(--primary-color)" /></Box>
                                            <Box className="text-container">
                                              View Attendance
                                            </Box>
                                          </MenuItem>

                                          {
                                            listing?.batch_id !== "" &&
                                            <>
                                              {
                                                listing?.id_card_status == "In-Progress" ?
                                                  <MenuItem
                                                    onClick={() => {
                                                      popupState.close();
                                                      popUpForConfirmationForNotReadyPlacement(listing, 'id_card')
                                                    }}
                                                  >
                                                    <Box className="icon-container"><CiEdit color="red" /></Box>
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
                                              {
                                                listing?.batch_type == "Job" &&
                                                <>
                                                  {listing?.campus_status == "In-Progress" ?
                                                    <MenuItem
                                                      onClick={() => {
                                                        popupState.close();
                                                        popUpForConfirmationForNotReadyPlacement(listing, 'campus')
                                                      }}
                                                    >
                                                      <Box className="icon-container"><CiEdit color="red" /></Box>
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
                                                    </MenuItem>}
                                                </>
                                              }
                                              {
                                                listing?.certificate_status == "In-Progress" ?
                                                  <MenuItem
                                                    onClick={() => {
                                                      popupState.close();
                                                      popUpForConfirmationForNotReadyPlacement(listing, 'Certificate')
                                                    }}
                                                  >
                                                    <Box className="icon-container"><CiEdit color="red" /></Box>
                                                    <Box className="text-container">
                                                      Cancel certificate Request
                                                    </Box>{" "}
                                                  </MenuItem> :
                                                  <MenuItem
                                                    onClick={() => {
                                                      popupState.close();
                                                      popUpForConfirmationForReadyPlacement(listing, 'Certificate')
                                                    }}
                                                  >
                                                    <Box className="icon-container"><HiOutlineCheck color="green" /></Box>
                                                    <Box className="text-container">
                                                      Request for certificate
                                                    </Box>{" "}
                                                  </MenuItem>}
                                            </>
                                          }
                                          {
                                            listing?.status != "completed" && (
                                              <MenuItem onClick={() => {
                                                setEditId(listing?.id);
                                                setCompleteBatchDetails(true);
                                              }}
                                              >
                                                <Box className="icon-container"><HiOutlineCheck color="green" /></Box>
                                                <Box className="text-container">
                                                  Complete Batch
                                                </Box>
                                              </MenuItem>
                                            )
                                          }
                                          <MenuItem onClick={() => {
                                            popUpForConfirmation(index, listing, "delete");
                                            popupState.close();
                                          }}
                                            className="for-delete"
                                          >
                                            <Box className="icon-container"><MdDeleteOutline color="red" /></Box>
                                            <Box className="text-container">Delete</Box>
                                          </MenuItem>
                                        </>
                                    }

                                  </Menu>
                                </div>
                              )}
                            </PopupState>
                          </Box>
                        </td>
                      </tr>
                    )
                  })
                }
              </tbody>
            </table>
            {
              state.SubscriptionsList && state.SubscriptionsList.length === 0 && (
                <div className="nodata-found-table">
                  <img src="https://img.freepik.com/premium-vector/no-data-found-empty-file-folder-concept-design-vector-illustration_620585-1698.jpg" />
                  <h3>no data is still added!</h3>
                  <div className="nodata-found-actions">
                    <Link to="/user/add-batch" className="themeBtn">
                      Add Batch
                    </Link>
                  </div>
                </div>
              )
            }
          </div>

          {state.SubscriptionsList && state.SubscriptionsList.length > 0 && (
            <div className="tablePagination">
              <div className="left">
                <p>
                  Results {page !== 1 ? page * 10 - 9 : page} -{" "}
                  {state.StudentOfBatch > page * 10
                    ? page * 10
                    : state.StudentOfBatch}{" "}
                  of {state.StudentOfBatch}
                </p>
              </div>
              <div className="right">
                <div className="paginationNavigation">
                  <nav aria-label="Page navigation example">
                    <Stack spacing={2}>
                      <Pagination
                        count={
                          parseInt(state.StudentOfBatch % 10) === 0
                            ? parseInt(state.StudentOfBatch / 10)
                            : parseInt(state.StudentOfBatch / 10 + 1)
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
        open={transferToModal}
        onClose={() => setTransferToModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="theme-modal-s1"
      >
        <div className="theme-modal-header">
          <DialogTitle id="alert-dialog-title" className="dialog-title">
            Transfer Batch
          </DialogTitle>
          <button className="close" onClick={() => setTransferToModal(false)}>
            <RiCloseLargeFill />
          </button>
        </div>
        <DialogContent className="theme-modal-body">
          <div className="row">
            <div className="col-xs-12">
              <div className="form-group">
                <label>Choose Batch</label>
                <select name="" id="" className="form-control">
                  <option>Batch1</option>
                  <option>Batch2</option>
                  <option>Batch3</option>
                  <option>Batch4</option>
                </select>
              </div>
            </div>
          </div>
        </DialogContent>
        <DialogActions className="theme-modal-footer">
          <button className="themeBtnOutline" onClick={() => setTransferToModal(false)}>
            Close
          </button>
          <button className="themeBtn">Submit</button>
        </DialogActions>
      </Dialog>
      <Dialog open={editBatchDetails} onClose={() => setEditBatchDetails(false)} aria-labelledby="alert-dialog-title" aria-describedby="alert-dialog-description" className="theme-modal-s1">
        <div className="theme-modal-header">
          <DialogTitle id="alert-dialog-title" className="dialog-title">
            Batch Edit
          </DialogTitle>
          <button className="close" onClick={() => setEditBatchDetails(false)}>
            <RiCloseLargeFill />
          </button>
        </div>
        <DialogContent className="theme-modal-body">
          <div className="row">
            <div className="col-xs-12">
              <div className="form-group">
                <label>Batch Id</label>
                <input
                  type="text"
                  className="form-control"
                  value={formdata.batch_id}
                  name="batch_id"
                  onChange={(e) => {
                    setFormdata((prev) => ({
                      ...prev,
                      batch_id: e.target.value,
                    }));
                  }}
                ></input>
              </div>
            </div>
            <div className="col-xs-12">
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={formdata.start_date}
                  name="start_date"
                  onChange={(e) => {
                    setFormdata((prev) => ({
                      ...prev,
                      start_date: e.target.value,
                    }));
                  }}
                ></input>
              </div>
            </div>
            <div className="col-xs-12">
              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  id="status"
                  className="form-control"
                  value={formdata.status}
                  onChange={(e) => {
                    setFormdata((prev) => ({
                      ...prev,
                      status: e.target.value,
                    }));
                  }}
                >
                  <option value={""}>Select Status</option>
                  <option value={"Active"}>Active</option>
                  <option value={"Pause"}>Pause</option>
                  <option value={"Upcoming"}>Upcoming</option>
                </select>
              </div>
            </div>
            <div className="col-xs-12">
              <div className="form-group">
                <label>Batch Type</label>
                <select
                  name="batch_type"
                  id="batch_type"
                  value={formdata.batch_type}
                  className="form-control"
                  onChange={(e) => {
                    setFormdata((prev) => ({
                      ...prev,
                      batch_type: e.target.value,
                    }));
                  }}
                >
                  <option value={""}>Select Batch Type</option>
                  <option value={"Job"}>Job</option>
                  <option value={"Internship"}>Internship</option>
                </select>
              </div>
            </div>
          </div>
        </DialogContent>
        <DialogActions className="theme-modal-footer">
          <button className="themeBtnOutline" onClick={() => setEditBatchDetails(false)}>
            Close
          </button>
          <button className="themeBtn" onClick={handleEditBatch}>
            Submit
          </button>
        </DialogActions>
      </Dialog>

      {/* Complete batch */}
      <Dialog open={completeBatchDetails} onClose={() => setCompleteBatchDetails(false)} aria-labelledby="alert-dialog-title" aria-describedby="alert-dialog-description" className="theme-modal-s1">
        <div className="theme-modal-header">
          <DialogTitle id="alert-dialog-title" className="dialog-title">
            Complete Batch
          </DialogTitle>
          <button className="close" onClick={() => setCompleteBatchDetails(false)}>
            <RiCloseLargeFill />
          </button>
        </div>
        <DialogContent className="theme-modal-body">
          <div className="row">
            <div className="col-xs-12">
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={endDate}
                  name="start_date"
                  onChange={(e) => {
                    setEndDate(e.target.value);
                  }}
                ></input>
              </div>
            </div>
          </div>
        </DialogContent>
        <DialogActions className="theme-modal-footer">
          <button className="themeBtnOutline" onClick={() => setCompleteBatchDetails(false)}>
            Close
          </button>
          <button className="themeBtn" onClick={handleCompleteBatchDetails}>
            Submit
          </button>
        </DialogActions>
      </Dialog>
      {/* Assign Batch */}
      <Dialog
        open={assignModal}
        onClose={() => setAssignModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="theme-modal-s1"
      >
        <div className="theme-modal-header">
          <DialogTitle id="alert-dialog-title">Assign This Batch</DialogTitle>
        </div>
        <DialogContent className="theme-modal-body">
          <div className="row">
            <div className="col-xs-12">
              <div className="form-group">
                <label>Assign Batch</label>

                <Select
                  isMulti
                  name="assignId"
                  options={
                    staffList?.map((it) => ({
                      label: `${it?.first_name} ${it?.last_name}`,
                      value: it?.id,
                    })) || []
                  }
                  value={
                    staffList
                      ?.filter((it) => assignId.includes(it.id))
                      .map((it) => ({
                        label: `${it.first_name} ${it.last_name}`,
                        value: it.id,
                      })) || []
                  }
                  className="basic-multi-select"
                  classNamePrefix="select"
                  onChange={(selectedOptions) => {
                    const selectedIds = selectedOptions.map((it) => it.value);
                    setAssignId(selectedIds);
                  }}
                />
              </div>
            </div>
          </div>
        </DialogContent>
        <DialogActions className="theme-modal-footer">
          <button
            className="themeBtnOutline"
            onClick={() => setAssignModal(false)}
          >
            Close
          </button>
          <button className="themeBtn" onClick={assignHandler} autoFocus>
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
    </>
  );
}
