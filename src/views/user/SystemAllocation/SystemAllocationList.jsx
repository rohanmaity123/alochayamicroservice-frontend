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
  DeleteStaf,
  GetAdminList,
  GetStafList,
} from "../../../actions/authAction";
import {
  Avatar,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Select,
} from "@mui/material";
import { RiCloseLargeFill } from "react-icons/ri";
import MultiSelect from "react-multiple-select-dropdown-lite";
import "react-multiple-select-dropdown-lite/dist/index.css";
import { DeleteSystemAlocationData, GetSystemAlocationAll } from "../../../actions/mainAction";
const initState = {
  searchTerm: "",
  assete_type: "",
  totalItem: "",
  loading: false,
  validate: false,
};

export default function SystemAllocationList() {
  const [state, dispatch] = useReducer(Reducer, initState);
  const [assignModal, setAssignModal] = useState(false);
  const navigator = useNavigate();
  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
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
  }, [page, state.searchTerm]);

  const getFilterwithPaginationList = async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetSystemAlocationAll({
      limit: 10,
      page: page,
      searchTerm: state.searchTerm,
    });
    if (response && response.data) {
      // setIsError(true)
      if (response.data.status === 200) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "assete_type", value: response.data.data },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalItem", value: response?.data?.total_count },
        });
      } else {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "assete_type", value: [] },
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
                  : deletedData.status && deletedData.status === "A"
                    ? "Inactive"
                    : "Active"}{" "}
                this Data?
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
    const response = await DeleteSystemAlocationData(delId);
    if (response && response.status === 200) {
      ToastHot.success("Data has been successfully deleted.");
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
        <title>System Allocation</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>System Allocation</h3>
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
              <Link to="/user/add-system-allocation" className="themeBtn">
                <i className="material-icons">add</i>Add New
              </Link>
            </div>
          </div>
        </div>

        <div className="listingMain">
          <div className="customTable allaccountsTable table-responsive scrollbox">
            <table className="table">
              <thead>
                <tr>
                  <th>Team member</th>
                  <th>Asset Type</th>
                  <th>Descriptions</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {
                  state.assete_type && state.assete_type.length > 0
                  && state.assete_type.map((item, index) => {
                    return (
                      <tr>
                        <td data-th="Team member">
                          <div className="td-name-with-image">
                            <div className="image-container">
                              <Avatar
                                style={{
                                  height: "40px",
                                  width: "40px",
                                  objectFit: "contain",
                                }}
                                src={item?.user?.image}
                                alt={item?.user?.first_name?.split(" ")[0]}
                              >{item?.user?.first_name?.split("")[0]}</Avatar>
                            </div>
                            <div className="text-container">{item?.user?.first_name} {item?.user?.last_name}</div>
                          </div>
                        </td>
                        <td data-th="Asset Type">
                          {
                            item?.assets?.length > 0 && item?.assets.map((item, index) => {
                              return (
                                <div className="tag-type-s3">
                                  <div className="tag-box">{item?.title} X  {item?.quantity}</div>
                                </div>
                              )
                            })
                          }

                        </td>
                        <td data-th="Descriptions" style={{ width: '50%' }}>
                          <p dangerouslySetInnerHTML={{ __html: item?.description }} />
                        </td>
                        <td className="actionTd w60px" data-th="Action">
                          <div class="dropdown">
                            <button class="btn dropdown-toggle" type="button" id="dropdownMenuButton1" data-bs-toggle="dropdown" aria-expanded="false">
                              <i class="material-icons">more_vert</i>
                            </button>
                            <ul class="dropdown-menu" aria-labelledby="dropdownMenuButton1">

                              <li><a style={{ cursor: "pointer" }} class="dropdown-item" onClick={() => navigator(`/user/edit-system-allocation?id=${item?.id}`, { state: item?.id })} >Edit</a></li>
                              <li><a style={{ cursor: "pointer" }} class="dropdown-item" onClick={() => popUpForConfirmation(index, item, "delete")}>Delete</a></li>
                            </ul>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                }


              </tbody>
            </table>
          </div>
        </div>

      </div>

    </>
  );
}
