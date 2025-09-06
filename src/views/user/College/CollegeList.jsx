import React, { useState, useEffect, useReducer } from "react";
import useAuth from "../../../hooks/useAuth";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import useGlobalStore from "../../../hooks/useGlobalStore";

// import { AllUserSearchAccountList, ChangeStatusAccount, ChangeStatusForMacSettingsApi, DeleteAnyAccount } from '../../../actions/authAction';
import Typography from "@mui/material/Typography";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot from "react-hot-toast";
import { confirmAlert } from "react-confirm-alert"; // Import
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import Reducer from "../../../services/Reducer";
import {
  DeleteCollegeHandler,
  GetCollegeList,
  MergeCollegesHandler,
} from "../../../actions/mainAction";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Select from "react-select";
import Loader from "../../../utils/Loader";


const initState = {
  searchTerm: "",
  SubscriptionsList: [],
  backupCollegeList: [],
  totalItem: "",
  loading: false,
  validate: false,
};

export default function CollegeList() {
  const [state, dispatch] = useReducer(Reducer, initState);

  const navigator = useNavigate();
  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
  const [mergeModal, setMergeModal] = useState(false);
  const [mergePreviewModal, setMergePreviewModal] = useState(false);

  const [fromCollege, setFromCollege] = useState(null);
  const [toCollege, setToCollege] = useState(null);
  const [mergeLoader, setMergeLoader] = useState(false);

  const handleChange = (event, value) => {
    setPage(value);
  };

  useEffect(() => {
    getFilterwithPaginationList();
  }, [page, state.searchTerm]);

  const getFilterwithPaginationList = async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetCollegeList(50, page, state.searchTerm);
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
          payload: { name: "totalItem", value: response?.data?.total_count },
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
  useEffect(() => {
    getAllCollegeList()
  }, [])
  const getAllCollegeList = async () => {
    const response = await GetCollegeList(10000, 1, "");
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "backupCollegeList", value: response.data.data },
        });

      } else {
        dispatch({
          type: "SETDATA",
          payload: { name: "backupCollegeList", value: [] },
        });
      }
    } else {
      ToastHot.error("Something went wrong");
      // toast.error("Something went wrong");
    }
  };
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
    newData.append("college_id", delId);
    const response = await DeleteCollegeHandler(newData);
    if (response && response.status === 200) {
      ToastHot.success("Account has been successfully deleted.");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  const mergeHandler = async () => {
    if (!fromCollege || !toCollege) {
      ToastHot.error("Please select colleges to merge");
      return;
    }
    setMergeLoader(true);
    const response = await MergeCollegesHandler({
      "from_college_id": fromCollege,
      "to_college_id": toCollege
    });
    if (response && response.status === 200) {
      ToastHot.success("Colleges merged successfully");
      setFromCollege(null)
      setToCollege(null)
      setMergeLoader(false);
      setMergeModal(false);
      setMergePreviewModal(false)
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
      setMergeLoader(false);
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
  const phoneNumberFormat = (value) => {
    let x = value.replace(/\D/g, "").match(/(\d{0,3})(\d{0,3})(\d{0,4})/);
    value = !x[2] ? x[1] : "(" + x[1] + ") " + x[2] + (x[3] ? "-" + x[3] : "");
    console.log(value);
    return value;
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
  return (
    <>
      <Helmet>
        <title>Colleges</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Colleges</h3>
          </div>
          <div className="right">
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
              <Link to="/user/add-college" className="themeBtn">
                <i className="material-icons">add</i>Add New
              </Link>
              <button className="themeBtn" onClick={() => setMergeModal(true)}>Merge Colleges</button>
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
                  <th className="">College Name</th>
                  <th>Short Name</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {state.SubscriptionsList &&
                  state.SubscriptionsList.length > 0 &&
                  state.SubscriptionsList.map((listing, index) => (
                    <tr key={index}>
                      <td className="w200px prewrap-text" data-th="Sl No">
                        {index + 1}
                      </td>
                      <td
                        data-th="College Name"
                        className=" w320px"
                      >
                        {listing?.name}
                      </td>

                      <td data-th="Short Name" className="w180px prewrap-text">
                        {listing.short_name}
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
                            {/* <li>
                              <a
                                style={{ cursor: "pointer" }}
                                class="dropdown-item"
                                onClick={() =>
                                  setMergeModal(true)
                                }
                              >
                                Merge
                              </a>
                            </li> */}
                            <li>
                              <a
                                style={{ cursor: "pointer" }}
                                class="dropdown-item"
                                onClick={() =>
                                  navigator("/user/edit-college", {
                                    state: listing,
                                  })
                                }
                              >
                                Edit
                              </a>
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
            {state.SubscriptionsList &&
              state.SubscriptionsList.length === 0 && (
                <div className="nodata-found-table">
                  <img src="https://img.freepik.com/premium-vector/no-data-found-empty-file-folder-concept-design-vector-illustration_620585-1698.jpg" />
                  <h3>no data is still added!</h3>
                  <div className="nodata-found-actions">
                    <Link to="/user/add-college" className="themeBtn">
                      Add College
                    </Link>
                  </div>
                </div>
              )}
          </div>

          {state.SubscriptionsList && state.SubscriptionsList.length > 0 && (
            <div className="tablePagination">
              <div className="left">
                <p>
                  Results {page !== 1 ? page * 50 - 9 : page} -{" "}
                  {state.totalItem > page * 50 ? page * 50 : state.totalItem} of{" "}
                  {state.totalItem}
                </p>
              </div>
              <div className="right">
                <div className="paginationNavigation">
                  <nav aria-label="Page navigation example">
                    <Stack spacing={2}>
                      <Pagination
                        count={
                          parseInt(state.totalItem % 50) === 0
                            ? parseInt(state.totalItem / 50)
                            : parseInt(state.totalItem / 50 + 1)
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
        open={mergeModal}
        onClose={() => setMergeModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="theme-modal-s1"
      >
        <div className="theme-modal-header">
          <h5 className="dialog-title" id="alert-dialog-title">Merge Colleges</h5>
        </div>
        <DialogContent className="theme-modal-body">
          <div className="row">
            <div className="col-xs-12">
              <div className="form-group">
                <label>Merge From</label>

                <Select
                  menuPosition="fixed"
                  name="fromCollege"
                  options={
                    state.backupCollegeList?.map((it) => ({
                      label: it?.name,
                      value: it?.id,
                    })) || []
                  }
                  value={
                    state.backupCollegeList
                      ?.filter((it) => it.id === fromCollege)
                      .map((it) => ({
                        label: it?.name,
                        value: it.id,
                      }))[0] || null
                  }
                  className="basic-single-select"
                  classNamePrefix="select"
                  onChange={(selectedOption) => {
                    setFromCollege(selectedOption?.value || null);
                  }}
                />
              </div>

              <div className="form-group">
                <label>Merge To</label>

                <Select
                  menuPosition="fixed"
                  name="toCollege"
                  options={
                    state.backupCollegeList?.map((it) => ({
                      label: it?.name,
                      value: it?.id,
                    })) || []
                  }
                  value={
                    state.backupCollegeList
                      ?.filter((it) => it.id === toCollege)
                      .map((it) => ({
                        label: it?.name,
                        value: it.id,
                      }))[0] || null
                  }
                  className="basic-single-select"
                  classNamePrefix="select"
                  onChange={(selectedOption) => {
                    setToCollege(selectedOption?.value || null);
                  }}
                />
              </div>
            </div>

          </div>
        </DialogContent>
        <DialogActions className="theme-modal-footer">
          <button
            className="themeBtnOutline"
            onClick={() => {
              setMergeModal(false);
              setFromCollege(null);
              setToCollege(null)
            }}
          >
            Close
          </button>
          <button className="themeBtn"
            onClick={() => {
              setMergeModal(false);
              setMergePreviewModal(true);
            }} autoFocus>

            Continue
          </button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={mergePreviewModal}
        onClose={() => setMergePreviewModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="theme-modal-s1"
      >
        <div className="theme-modal-header">
          <h5 className="dialog-title" id="alert-dialog-title">You are merging </h5>
        </div>
        <DialogContent className="theme-modal-body">
          <div className="merging-alert-list">
            <div className="merging-alert-col">
              <div className="form-group">
                <label>From</label>
                <h4>{state.backupCollegeList
                  ?.find((it) => it.id === fromCollege)?.name || '-'}</h4>
              </div>
            </div>
            <div className="merging-alert-icon">
              <div className="form-group">
                <img src="/images/merge.svg" alt="" />
              </div>
            </div>
            <div className="merging-alert-col">
              <div className="form-group">

                <label>To</label>
                <h4>{state.backupCollegeList
                  ?.find((it) => it.id === toCollege)?.name || '-'}</h4>
              </div>
            </div>
          </div>
        </DialogContent>
        <DialogActions className="theme-modal-footer">
          <button
            className="themeBtnOutline"
            onClick={() => {
              setMergePreviewModal(false);
              setFromCollege(null);
              setToCollege(null)
            }}
          >
            Close
          </button>
          <button className="themeBtn" onClick={mergeHandler} autoFocus>
            {mergeLoader ? (
              <Loader
                loaderWidth={"30px"}
                loaderHeight={"30px"}
                position={"relative"}
              />
            ) : (
              "Merge"
            )}
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
}
