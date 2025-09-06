import React, {
    useState,
    useEffect,
    useReducer,
    useRef,
    useCallback,
    use,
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
import { Alert, Avatar, Button, Divider, Grid } from "@mui/material";
import { IoCameraOutline } from "react-icons/io5";
import {
    Tooltip
} from "@mui/material";
import Select from "react-select";

import {

    DeleteSeminarFormHandler,

    GetSalesChartData,

    GetSeminarList,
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
import { GetStafList } from "../../../actions/authAction";

const initState = {
    searchTerm: "",
    SubscriptionsList: "",
    totalItem: "",
    selectedStaff: "",
    loading: false,
    validate: false,
    staffList: [],
    salesChartData: [],
};
const statusOption = [
    { label: "Active", value: 1 },
    { label: "Upcomming", value: 2 },
    { label: "Completed", value: 3 },
    { label: "Cancelled", value: 4 },
];
export default function SalesDashboard() {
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

    const getListFormat = (listFromApi, labelName) => {
        let list = [];
        // gender
        listFromApi &&
            listFromApi.length > 0 &&
            listFromApi.map((data) => {
                let obj = {
                    id: data.id,
                    label: data[labelName] + (data.last_name ? " " + data.last_name : ""),
                    value: data.id,
                };
                list.push(obj);
            });
        return list;
    };

    const hasPermissionFor = (moduleName) => {
        return user?.permissions?.some(
            (item) => item.id === moduleName && item.permission === "Yes"
        );
    }
    const handleNoteModalOpen = () => {
        toggleForModal('TOGGLE_ADD_NOTE_MODAL')
    }
    useEffect(() => {
        getFilterWithPaginationList();
    }, [state.selectedCollege, page]);
    useEffect(() => {
        getStaffList()
    }, []);
    useEffect(() => {
        getChartListData();
    }, [state.selectedStaff, startDate, endDate]);

    const getStaffList = async () => {
        const response = await GetStafList({ searchTerm: "", page: 1, limit: 10000 });
        if (response && response.data) {
            if (response.data.status === 200) {
                dispatch({
                    type: "SETDATA",
                    payload: {
                        name: "staffList",
                        value: getListFormat(response.data.data, "first_name"),
                    },
                });
            }
        } else {
            console.log("error");
        }
    };
    const getChartListData = async () => {
        const response = await GetSalesChartData({ userId: state.selectedStaff, startDate: startDate ? moment(startDate).format('YYYY-MM-DD') : "", endDate: endDate ? moment(endDate).format('YYYY-MM-DD') : "" });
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
            collegeId: state.selectedCollege !== "" ? state.selectedCollege : "",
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
            <div className="listingPages allAccountsPage">
                <div className=" admissionForm-wrapper-sec">
                    {/* <div class="payment-user-info-card">
                        <div className="top-info">
                            <figure>
                                <div className="user-image">
                                    <img src="/images/default-user-img.svg" alt="" />
                                </div>
                                <figcaption>

                                    <div className="h3-with-upload-btn">
                                        <h3>{admissiondata?.name}</h3>
                                      
                                    </div>
                                    <ul className="label-with-value-lists">
                                        <li className="w-100">
                                            <label>Short Name :{admissiondata?.short_name}</label>
                                            <p></p>
                                        </li>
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
                                {user?.role == "admin" || ((hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff"))) ? (

                                    <button className="themeBtn" onClick={() => navigate('/user/seminar-add?collegeId=' + dataReceived?.id)}>
                                        <FaPlus />Add Activity
                                    </button>) : null}
                            </div>
                        </div>

                    </div> */}
                    {/* <div className="common-tab-s2">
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
                    </div> */}
                    <div className="row layout-fix-row">
                        <div className="col-12 col-lg-12 layout-fix-col">
                            <div className="layout-chart-box">
                                <div className="layout-chart-heading">
                                    <h4>Sales</h4>
                                    <div className="right-filters">
                                        <div className="input-box-width-285px">
                                            <Select
                                                //   isMulti
                                                // isClearable
                                                options={state.staffList}
                                                placeholder="Select Staff"
                                                value={state.selectedStaff != "" ? state.staffList.find(option => option.value === state.selectedStaff) : null}
                                                onChange={(selectedOption) =>
                                                    dispatch({
                                                        type: "SETDATA",
                                                        payload: {
                                                            name: "selectedStaff",
                                                            value: selectedOption.value || "",
                                                        },
                                                    })
                                                }
                                            /></div>
                                    </div>
                                </div>
                                <BarChartComponent
                                    data={state.salesChartData}
                                    setStartDate={setStartDate}
                                    setEndDate={setEndDate}
                                />
                            </div>
                        </div>

                        {/* <div className="col-12 col-lg-6 layout-fix-col">
                            <div className="layout-chart-box">
                                <div className="layout-chart-heading">
                                    <h4>Heading</h4>
                                    <div className="right-filters">
                                        <div className="input-box-width-285px">

                                        </div>
                                    </div>
                                </div>
                                <div className="layout-chart-white-card-box loader-center">
                                    <div className="w-100">
                                        <div className="rg-filters">
                                            <ul>
                                                <li>
                                                    <button id="custodyMyCase" className="active">
                                                        test 1
                                                    </button>
                                                </li>
                                                <li>
                                                    <button id="custodyAllCases" className="">
                                                        test 2
                                                    </button>
                                                </li>
                                            </ul>
                                        </div>
                                        chartbox
                                    </div>
                                </div>
                            </div>
                        </div> */}


                    </div>

                </div>
            </div>
        </>
    );
}
