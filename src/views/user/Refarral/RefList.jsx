import React, { useState, useEffect, useReducer } from "react";
import useAuth from "../../../hooks/useAuth";
import { Helmet } from "react-helmet";
import useGlobalStore from "../../../hooks/useGlobalStore";

import { Link } from "react-router-dom";

// import { AllUserSearchAccountList, ChangeStatusAccount, ChangeStatusForMacSettingsApi, DeleteAnyAccount } from '../../../actions/authAction';
import Typography from "@mui/material/Typography";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot from "react-hot-toast";
import { confirmAlert } from "react-confirm-alert"; // Import
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import Reducer from "../../../services/Reducer";
import moment from "moment";
import Loader from "../../../utils/Loader";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import { Box } from "@mui/material";

import {
  GetAllRefarral,
  DeleteRefarral,
  UpdateRefarral,
  GetRefarralById,
} from "../../../actions/mainAction";
import { FiArrowRight } from "react-icons/fi";
import { GetStafList } from "../../../actions/authAction";
import { useSelector } from "react-redux";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  loading: false,
  validate: false,
};

export default function RefarList() {
  const [state, dispatch] = useReducer(Reducer, initState);
  const { user } = useSelector((state) => state.user);

  const [admissionData, setAdmissionData] = useState({});
  const [refamount, setRefamount] = useState("");
  const [refarraModal, setRefarraModal] = useState(false);
  const [staffList, setStaffList] = useState([]);
  const [refLoader, setRefloader] = useState(false);
  const [staffId, setStaffId] = useState("");

  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
  const handleChange = (event, value) => {
    setPage(value);
  };

  useEffect(() => {
    getFilterwithPaginationList();
  }, [page, staffId]);

  const UpdateRefarralAmount = async () => {
    console.log("ref id", admissionData?.id);
    setRefloader(true);
    let newData = new FormData();
    newData.append("id", admissionData?.id);
    newData.append("admission_id", admissionData?.admission_id);
    newData.append("counsellor_id", admissionData?.admin_id);
    newData.append("amount", refamount);
    const response = await UpdateRefarral(newData);
    if (response && response.status === 200) {
      ToastHot.success("Amount Updated successfull");
      getFilterwithPaginationList();
      setRefarraModal(false);
      setRefloader(false);
      setRefamount("");
    } else {
      ToastHot.error("Something went wrong");
      setRefloader(false);
    }
  };
  console.log("my-res", admissionData);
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
  const getFilterwithPaginationList = async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetAllRefarral(page, 10, staffId);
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
          payload: { name: "totalItem", value: response.data?.totalItem },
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
                      deleteRef(deletedData);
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
  const deleteRef = async (deletedData) => {
    let delId = deletedData.id;
    console.log("delId", delId);
    let newData = new FormData();
    newData.append("id", delId);
    const response = await DeleteRefarral(newData);
    if (response && response.status === 200) {
      ToastHot.success("Refarral has been successfully deleted.");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  useEffect(() => {
    getStaffList();
  }, []);
  console.log("State for Account Page-----", state);
  console.log("This : ", state.SubscriptionsList);
  return (
    <>
      <Helmet>
        <title>Refarral List</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Refarral</h3>
          </div>
          <div className="right">
            <div className="rightInner">
              {user && user?.role == "admin" || (user?.roles?.Admission && (user?.roles?.Admission == "admin" ||
                user?.roles?.Admission == "admin-staff" ||
                user?.roles?.Admission == "data-operator")) ? (
                <div className="form-group">
                  <select
                    class="form-control"
                    aria-label="Default select example"
                    name="staffId"
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                  >
                    <option selected value={""}>
                      --- Counsellor ---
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
            </div>
          </div>

        </div>

        <div className="listingMain">
          {state.loading && <LoadingScreen />}
          <div className="customTable allaccountsTable table-responsive scrollbox">

            <table className="table">
              <thead>
                <tr>
                  <th>Sl No</th>
                  <th>Name</th>
                  <th>Addmissio No</th>
                  <th> Ref Date</th>
                  <th>Phone Number</th>
                  <th>Amount</th>
                  {/* <th>Batch Name</th> */}
                  <th>Email</th>
                  <th>counsellor Name</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {state.SubscriptionsList &&
                  state.SubscriptionsList.length > 0 &&
                  state.SubscriptionsList.map((listing, index) => (
                    <tr>
                      <td className="prewrap-text" data-th="Sl No">
                        {index + 1}
                      </td>
                      <td data-th="Name">
                        <Link
                          to={`/user/payment-list?id=${listing?.admission?.id}`}
                          state={listing}
                          target="_blank"
                          className="link-with-icon"
                        >
                          <div className="link-text">{listing?.admission?.name}</div>
                          <div className="icon">
                            <FiArrowRight />
                          </div>
                        </Link>
                      </td>
                      <td
                        data-th="Addmissio No"

                      >
                        {listing?.admission?.admission_no}
                      </td>
                      <td data-th="Ref Date">
                        {listing?.admission?.admission_date
                          ? moment(listing?.admission?.admission_date).format(
                            "MM/DD/YYYY"
                          )
                          : "-"}
                      </td>
                      <td
                        data-th="Phone Number"

                      >
                        {listing?.admission?.phone}
                      </td>
                      <td data-th="Amount">
                        {listing?.amount}
                      </td>
                      {/* <td data-th="Batch Name">
                        {listing?.admission?.admission_no}
                      </td> */}
                      <td data-th="Email">
                        {listing?.admission?.email}
                      </td>
                      <td
                        data-th="counsellor Name"

                      >
                        {listing?.counsellor?.first_name}{" "}
                        {listing?.counsellor?.last_name}
                      </td>
                      <td className="actionTd w60px" data-th="Action">
                        <div class="dropdown">
                          <button
                            class="btn dropdown-toggle"
                            type="button"
                            id="dropdownMenuButton1"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                          >
                            <i class="material-icons">more_vert</i>
                          </button>
                          <ul
                            class="dropdown-menu"
                            aria-labelledby="dropdownMenuButton1"
                          >
                            <li>
                              <MenuItem
                                onClick={async () => {
                                  setRefarraModal(true);
                                  setAdmissionData(listing);
                                  getRefAmountsById(listing.id);
                                }}
                              >
                                <Box className="text-container">Edit Ref.</Box>{" "}
                              </MenuItem>
                            </li>
                            <li>
                              <a
                                style={{ cursor: "pointer" }}
                                class="dropdown-item"
                                onClick={() =>
                                  popUpForConfirmation(index, listing, "delete")
                                }
                              >
                                Delete
                              </a>
                            </li>
                          </ul>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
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
        open={refarraModal}
        onClose={() => setRefarraModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">Refarrala Amount</DialogTitle>
        <DialogContent>
          <div className="row">
            <div className="form-group">
              <label>
                Referral Amount Rs: <b>{admissionData?.amount ?? 0}</b>
              </label>

              <input
                className="form-control"
                name="refamount"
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

          <button className="themeBtn" onClick={UpdateRefarralAmount} autoFocus>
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
        </DialogActions>
      </Dialog>
    </>
  );
}
