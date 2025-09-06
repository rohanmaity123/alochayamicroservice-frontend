import React, { useEffect, useReducer } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot from "react-hot-toast";
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import Reducer from "../../../services/Reducer";
import { GetExportList, StudentSearchAdmission } from "../../../actions/mainAction";
import moment from "moment";
import { Box, debounce, Pagination, Stack } from "@mui/material";
import { DownloadOutlined } from "@mui/icons-material";
import { useSelector } from "react-redux";
import { FiArrowRight } from "react-icons/fi";

const initState = {
    searchTerm: "",
    SubscriptionsList: [],
    totalItem: "",
    TotalAmountOfBatch: "",
    TotalPendingOfBatch: "",
    TotalPaidOfBatch: "",
    loading: false,
    validate: false,
};

export default function StudentSearch() {
    const [state, dispatch] = useReducer(Reducer, initState);
    const [page, setPage] = React.useState(1);
    const { user } = useSelector((state) => state.user);

    const handleChange = (event, value) => {
        setPage(value);
    };

    useEffect(() => {
        if (state.searchTerm !== "") {
            getFilterwithPaginationList();
        }
    }, [state.searchTerm]);

    const hasPermissionFor = (moduleName) => {
        return user?.permissions?.some(
            (item) => item.id === moduleName && item.permission === "Yes"
        );
    }
    const getFilterwithPaginationList = async () => {
        dispatch({ type: "LOAD", payload: true });
        const response = await StudentSearchAdmission(state.searchTerm);
        if (response.status === 200) {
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
    return (
        <>
            <Helmet>
                <title>Student Search</title>
            </Helmet>

            <div className="listingPages allAccountsPage">
                    <div className="header-student-search-box-xl">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Student Search"
                            id="searchTerm"
                            name="searchTerm"
                            onChange={optimizedVersion}
                        /><i className="material-icons">search</i>
                    </div>
                <div className="listingMain">

                    {/* <div className="student-search-results">
                        {state.SubscriptionsList &&
                            state.SubscriptionsList.length > 0 &&
                            state.SubscriptionsList.map((listing, index) => (
                                <div className="payment-user-info-card">
                                    <div className="top-info">
                                        <figure>
                                            <div className="user-image">
                                                <img src="/images/default-user-img.svg" alt="" />
                                            </div>
                                            <figcaption>
                                                <div className="h3-with-upload-btn">
                                                    <h3>{listing?.name}</h3>
                                                </div>
                                                <ul className="label-with-value-lists">
                                                    <li className="w-100">
                                                        <label>Admission Date</label>
                                                        <p>{listing?.admission_date
                                                        ? moment(listing?.admission_date).format(
                                                            "MM/DD/YYYY"
                                                        )
                                                        : "-"}</p>
                                                    </li>
                                                    <li className="w-100">
                                                        <label>Phone Number :</label>
                                                        <p>{listing?.phone}</p>
                                                    </li>
                                                </ul>
                                            </figcaption>
                                        </figure>
                                    </div>
                                    <div className="bottom-info">
                                        <ul className="label-with-value-lists">

                                            <li>
                                                <label>Course</label>
                                                <p>{listing?.course}</p>
                                            </li>
                                            <li>
                                                <label>College</label>
                                                <p>{listing?.college}</p>
                                            </li>
                                            <li>
                                                <label>Stream</label>
                                                <p>{listing?.stream}</p>
                                            </li>
                                            <li>
                                                <label>Passout Year</label>
                                                <p>{listing?.passout_year}</p>
                                            </li>
                                            <li>
                                                 {user?.role == "admin" || user?.roles?.Faculty == "user" || (hasPermissionFor(1) && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff" || user?.roles?.Admission == "data-operator") || user?.roles?.Admission == "user") ?
                                        <>
                                            <tlabelh>Total Amount</tlabelh>
                                            <th>Total Paid</th>
                                        </> : null
                                    }
                                                <p></p>
                                            </li>
                                            <li>
                                                <label>Total Paid</label>
                                                <p></p>
                                            </li>
                                            <li>
                                                <label>Pending Payment</label>
                                                <p></p>
                                            </li>
                                            <li>
                                                <label>Created For</label>
                                                <p></p>
                                            </li>
                                        </ul>
                                        <div className="batch-id">
                                            Batch : <span>{listing?.batch?.batch_name || "Not assigned"}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div> */}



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
                                    {/* <th>Referral Amount</th> */}
                                    <th>Created For</th>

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

                                            <td data-th="Created For" className="w320px">
                                                {listing?.created_for_details?.first_name}{" "}
                                                {listing?.created_for_details?.last_name}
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
