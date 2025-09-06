import React, { useState, useEffect, useReducer, use } from "react";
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
  ChangeStatusStaf,
  DeleteStaf,
  GetAdminList,
  GetStafList,
  GetStafListNew,
} from "../../../actions/authAction";
import {
  Avatar,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import Select from "react-select";

import { RiCloseLargeFill } from "react-icons/ri";
import MultiSelect from "react-multiple-select-dropdown-lite";
import "react-multiple-select-dropdown-lite/dist/index.css";
import { GetTagList, GetUserTypeList } from "../../../actions/mainAction";
import ChangeStatusModal from "../../../components/Modals/ChangeStatusModal";
const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  selectedTag: [],
  tagList: [],
  totalItem: "",
  loading: false,
  validate: false,
};

export default function StafList() {
  const [state, dispatch] = useReducer(Reducer, initState);
  const [assignModal, setAssignModal] = useState(false);
  const { TOGGLE_CHANGE_STATUS_MODAL, toggleForModal } = useGlobalStore();
  const navigator = useNavigate();
  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
  const [status, setStatus] = useState("");
  const [userType, setUserType] = useState("");
  const [userTypeList, setUserTypeList] = useState([]);
  const [tags, setTags] = useState("");
  const [statusData, setStatusData] = useState(null)

  const handleChange = (event, value) => {
    setPage(value);
  };

  const [value, setvalue] = useState('')

  const handleOnchange = val => {
    setvalue(val)
  }

  const options = [
    { label: 'Option 1', value: 'option_1' },
    { label: 'Option 2', value: 'option_2' },
    { label: 'Option 3', value: 'option_3' },
    { label: 'Option 4', value: 'option_4' },
  ]

  useEffect(() => {
    getFilterwithPaginationList();
  }, [page, state.searchTerm, status, userType, state.selectedTag]);
  useEffect(() => {
    getUserTypeList();
    getTagList()
  }, [])
  const getUserTypeList = async () => {
    const response = await GetUserTypeList(1000, page, "");
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({
          type: "SETDATA",
          payload: { name: "userTypeList", value: response.data.data },
        });
      } else {
        dispatch({
          type: "SETDATA",
          payload: { name: "userTypeList", value: [] },
        });
      }
    }
  };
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
  const getTagList = async () => {
    const response = await GetTagList();
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({
          type: "SETDATA",
          payload: { name: "tagList", value: getListFormat(response.data.data, "title") },
        });
      } else {
        dispatch({
          type: "SETDATA",
          payload: { name: "tagList", value: [] },
        });
      }
    }
  };
  const getFilterwithPaginationList = async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetStafListNew({
      limit: 10,
      page: page,
      searchTerm: state.searchTerm,
      status: status,
      user_type: userType,
      tag_id: state.selectedTag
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
                <RiCloseLargeFill />
              </div>
            </div>
            <div className="alert-popup-bodypart">
              <p>
                You want to{" "}
                {type && type === "delete"
                  ? type
                  : deletedData.status && deletedData.status === "active"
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
                  <button
                    className="alert--submit-btn"
                    onClick={() => {
                      changeStatus(index, deletedData);
                      onClose();
                    }}
                  >
                    Yes
                  </button>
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
    newData.append("staff_id", delId);
    const response = await DeleteStaf(newData);
    if (response && response.status === 200) {
      ToastHot.success("Account has been successfully deleted.");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  const changeStatus = async (index, statusData) => {
    let statId = statusData.id;
    const response = await ChangeStatusStaf({
      "user_id": statId
    });
    if (response && response.status === 200) {
      ToastHot.success("Status has been successfully Changed.");
      getFilterwithPaginationList();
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
        <title>Staff List</title>
      </Helmet>
      {
        TOGGLE_CHANGE_STATUS_MODAL && <ChangeStatusModal statusData={statusData} calbackfunc={getFilterwithPaginationList} />
      }
      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Staff List</h3>
          </div>
          <div className="right">
            <div className="rightInner">
              <div className="filter-div w-160px">
                <Select
                  isMulti
                  isClearable
                  options={state.tagList}
                  value={state.tagList.filter((ls) =>
                    state.selectedTag.includes(ls.id)
                  )}
                  onChange={(selectedOption) =>
                    dispatch({
                      type: "SETDATA",
                      payload: {
                        name: "selectedTag",
                        value:
                          selectedOption.map((element) => element.id) ||
                          [],
                      },
                    })
                  }
                />
              </div>
              <div className="filter-div w-160px">
                <select className="form-control"
                  value={userType}
                  onChange={(e) => setUserType(e.target.value)}
                >
                  <option value={""}>--All--</option>
                  {
                    state.userTypeList && state.userTypeList.length > 0 && state.userTypeList.map((item, index) => {
                      return (
                        <option key={index} value={item?.id}>{item?.title}</option>
                      )
                    })
                  }
                </select>
              </div>
              <div className="filter-div w-132px">
                <select className="form-control"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value={""}>--Select Status--</option>
                  <option value={"active"}>Active</option>
                  <option value={"inactive"}>Inactive</option>
                </select>
              </div>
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
              {/* <Link to="/user/add-staf" className="themeBtn">
                <i className="material-icons">add</i>Add New
              </Link> */}
            </div>

          </div>
        </div>

        <div className="listingMain">
          {state.loading && <LoadingScreen />}
          <div className="customTable allaccountsTable table-responsive scrollbox">
            <table className="table">
              <thead>
                <tr>
                  <th className="d-none1400px">Image</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone Number</th>
                  {/* <th>Role</th>
                  <th>Module</th> */}
                  <th>User Type</th>
                  <th>Tags</th>
                  <th>Status</th>

                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {state.SubscriptionsList &&
                  state.SubscriptionsList.length > 0 &&
                  state.SubscriptionsList.map((listing, index) => (
                    <tr>
                      <td data-th="Image" className="d-none1400px w320px">
                        <Avatar
                          style={{
                            height: "80px",
                            width: "80px",
                            objectFit: "contain",
                          }}
                          src={listing?.image}
                          alt={listing?.first_name?.split(" ")[0]}
                        >{listing?.first_name?.split("")[0]}</Avatar>
                      </td>

                      <td data-th="Staf Name" className="w180px prewrap-text">
                        {listing?.first_name} {listing.last_name}
                      </td>
                      <td data-th="Email" className="w250px prewrap-text">
                        {listing?.email}
                      </td>
                      <td
                        data-th="Phone Number"
                        className="w180px prewrap-text"
                      >
                        {listing?.mobile
                          ? phoneNumberFormat(listing.mobile)
                          : "-"}
                      </td>
                      {/* <td data-th="Role" className="w180px prewrap-text">
                        {listing?.role}
                      </td>
                      <td data-th="Module" className="w250px prewrap-text">
                        {listing?.userAddePermissions?.length > 0 && listing?.userAddePermissions.map((item, index) => {
                          return (
                            <li key={index} className="tag">
                              {item?.permission?.name}({item?.role?.name})
                            </li>
                          );
                        })}
                      </td> */}
                      <td data-th="User Type" className="w180px prewrap-text">
                        {listing?.user_type}
                      </td>
                      <td data-th="Tags" className="w180px prewrap-text">
                        <div className="tag-type-s3">
                          {listing?.tags?.map((item) => {
                            return (
                              <button className="tag-box">{item?.title}</button>
                            )
                          })}
                        </div>
                      </td>
                      <td data-th="Status" className="w180px prewrap-text">
                        <div className={`tag-type-s2 ${listing?.status ? 'active' : ""}`}>
                          <div className="tagbox">
                            {listing?.status}
                          </div>
                        </div>
                      </td>
                      <td className="actionTd w60px" data-th="Action">
                        {
                          listing?.role == "admin" ? "" :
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
                                  <a
                                    style={{ cursor: "pointer" }}
                                    class="dropdown-item"
                                    onClick={() => {
                                      // popUpForConfirmation(index, listing, "status")
                                      toggleForModal("TOGGLE_CHANGE_STATUS_MODAL");
                                      setStatusData(listing)
                                    }}
                                  >
                                    Change Status
                                  </a>
                                </li>
                                {/* <li>
                              <a
                                style={{ cursor: "pointer" }}
                                class="dropdown-item"
                                onClick={() =>
                                  navigator("/user/edit-staf", {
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
                                  navigator("/user/staff-password-change", {
                                    state: listing,
                                  })
                                }
                              >
                                Change Password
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
                            </li> */}
                              </ul>
                            </div>}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {state.SubscriptionsList &&
              state.SubscriptionsList.length === 0 && (
                <div className="nodata-found-table">
                  <img src="https://img.freepik.com/premium-vector/no-data-found-empty-file-folder-concept-design-vector-illustration_620585-1698.jpg" />
                  <h3>no account is still added!</h3>
                  <div className="nodata-found-actions">
                    <Link to="/user/add-staf" className="themeBtn">
                      Add Account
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
        open={assignModal}
        onClose={() => setAssignModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="theme-modal-s1"

      >
        <div className="theme-modal-header">
          <DialogTitle id="alert-dialog-title" className="dialog-title">
            Assign
          </DialogTitle>
          <button className="close" onClick={() => setAssignModal(false)}>
            <RiCloseLargeFill />
          </button>
        </div>
        <DialogContent className="theme-modal-body" style={{ height: "900px", maxHeight: "90%" }} >
          <div className="row-xs-12">
            <div className="col-xs-12">
              <div className="app">
                <div className="preview-values">
                  <h4>--Select Member--</h4>
                  {value}
                </div>

                <MultiSelect onChange={handleOnchange} options={options} />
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
          <button className="themeBtn">Submit</button>
        </DialogActions>
      </Dialog>
    </>
  );
}
