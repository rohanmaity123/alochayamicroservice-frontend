import React, { useCallback, useEffect, useReducer, useState } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot, { toast } from "react-hot-toast";
import Select from 'react-select';
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import Reducer from "../../../services/Reducer";
import { AssignLeads, AssignTags, DeleteAllLead, GetExportList, GetLeadsTitle } from "../../../actions/mainAction";
import moment from "moment";
import { debounce, Dialog, DialogActions, DialogContent, DialogTitle, Pagination, Stack } from "@mui/material";
import { DownloadOutlined, Refresh } from "@mui/icons-material";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import { Box, Button, Menu, MenuItem } from "@mui/material";
import Slider from "react-slick";
import { HiDotsVertical } from "react-icons/hi";
import { confirmAlert } from "react-confirm-alert";
import Loader from "../../../utils/Loader";
import { GetAdmissionCount, GetStafList, GetTagList } from "../../../actions/authAction";
import { useSelector } from "react-redux";
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  TotalAmountOfBatch: "",
  TotalPendingOfBatch: "",
  TotalPaidOfBatch: "",
  selectedTagId: "",
  loading: false,
  validate: false,
};

export default function ImportLeads() {
  const { user } = useSelector((state) => state.user);
  var tabSettings = {
    dots: false,
    infinite: false,
    variableWidth: true
  };
  const [state, dispatch] = useReducer(Reducer, initState);
  const [page, setPage] = React.useState(1);
  const [assignModal, setAssignModal] = useState(false);
  const [addTagModal, setAddTagsModal] = useState(false);
  const [staffList, setStaffList] = useState([]);
  const [tagsList, setTagsList] = useState([]);
  const [assignLoader, setAssignLoader] = useState(false);
  const [assignId, setAssignId] = useState("");
  const [tagId, setTagId] = useState("");
  const [editId, setEditId] = useState("");
  const [filterMember, setFilterMember] = useState("")
  const handleChange = (event, value) => {
    setPage(value);
  };

  useEffect(() => {
    getStaffList();
    getTagsList();
  }, []);

  useEffect(() => {
    getFilterwithPaginationList();
    getStaffList();
  }, [page, filterMember, state.searchTerm, state.selectedTagId]);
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
  const getTagsList = async () => {
    const response = await GetTagList({ searchTerm: "", page: 1, limit: 100 });
    if (response && response.data) {
      if (response.data.status === 200) {
        setTagsList(response?.data?.data);
      } else {
        setTagsList([]);
      }
    } else {
      console.log("error");
    }
  };
  const tagOptions = tagsList.map((tag) => ({
    value: tag.id,
    label: tag.title,
  }));
  const getAdmissionCount = async (refreshData) => {
    const response = await GetAdmissionCount({ lead_title_id: refreshData?.id });
    if (response && response.data) {
      if (response.data.status === 200) {
        console.log('response?.data?.data', response?.data?.data)
        // setStaffList(response?.data?.data);
        getFilterwithPaginationList()
      } else {
        // setStaffList([]);
      }
    } else {
      console.log("error");
    }
  };
  const getFilterwithPaginationList = async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetLeadsTitle(page, 10, filterMember, state.searchTerm, state.selectedTagId?.id || '');
    if (response.status === 200) {
      if (response?.data) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "SubscriptionsList", value: response.data.data },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalItem", value: response.data?.total_count },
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

  const deleteContact = async (index, deletedData) => {
    let delId = deletedData.id;
    let newData = new FormData();
    newData.append("lead_title_id", delId);
    const response = await DeleteAllLead(newData);
    if (response && response.status === 200) {
      ToastHot.success("List has been successfully deleted.");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  const assignHandler = async () => {
    if (assignId.trim() == "") {
      return toast.error("select assign batch");
    }
    setAssignLoader(true);
    const response = await AssignLeads({
      "lead_title_id": editId,
      "created_for": assignId
    });
    if (response && response.status === 200) {
      ToastHot.success("Assign successfull");
      getFilterwithPaginationList();
      setAssignModal(false);
      setAssignLoader(false);
    } else {
      ToastHot.error("Something went wrong");
      setAssignLoader(false);
    }
  };

  const tagsHandler = async () => {
    console.log(tagId)
    if (!tagId) {
      return toast.error("select tag");
    }
    setAssignLoader(true);
    const response = await AssignTags({
      "lead_title_id": editId,
      "lead_tag_id": tagId
    });
    if (response && response.status === 200) {
      ToastHot.success("Tag successfull");
      getFilterwithPaginationList();
      setAddTagsModal(false);
      setAssignLoader(false);
    } else {
      ToastHot.error("Something went wrong");
      setAssignLoader(false);
    }
  };
  const hasPermissionFor = (moduleName) => {
    return user?.permissions?.some(
      (item) => item.id === moduleName && item.permission === "Yes"
    );
  };
  const handleChangeSearch = (e) => {
    const { value } = e.target;
    dispatch({ type: "SETDATA", payload: { name: "searchTerm", value: decodeURI(value) }, });
  };

  const optimizedVersion = useCallback(debounce(handleChangeSearch), []);

  const selectTag = (value) => {
    dispatch({ type: "SETDATA", payload: { name: "selectedTagId", value: value }, });
  };

  return (
    <>
      <Helmet>
        <title>Import Leads</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Import Leads</h3>
            <div className="searchGroup onlyfor-responsive w-160px">
              <div className="inputgroup">
                <select className="form-control" value={filterMember} onChange={(e) => setFilterMember(e.target.value)}>
                  <option value="">All</option>
                  <option value={"not_assigned"}>Not Assigned</option>
                  {staffList.length > 0 &&
                    staffList?.map((it, ind) => {
                      return (
                        <option key={ind} value={it?.id}>
                          {it?.first_name} {it?.last_name}
                        </option>
                      );
                    })}
                </select>
              </div>
            </div>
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
              <div className="searchGroup onlyfor-desktop">
                <div className="inputgroup">
                  <select className="form-control" value={filterMember} onChange={(e) => setFilterMember(e.target.value)}>
                    <option value="">All</option>
                    <option value={"not_assigned"}>Not Assigned</option>
                    {staffList.length > 0 &&
                      staffList?.map((it, ind) => {
                        return (
                          <option key={ind} value={it?.id}>
                            {it?.first_name} {it?.last_name}
                          </option>
                        );
                      })}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="listingMain">
          {state.loading && <LoadingScreen />}
          <div className="two-tab-space-between">
            <div className="theme-tab-s1 w-100">
              <Slider {...tabSettings} className="slick-slider-for-tab">
                <button type="button"
                  className={`theme-tab-s1-btn ${state.selectedTagId == "" ? 'active' : ''}`}

                  onClick={() => selectTag("")}
                >All</button>
                {tagsList &&
                  tagsList.length > 0 &&
                  tagsList.map((it, ind) => (
                    <button type="button"
                      className={`theme-tab-s1-btn ${state.selectedTagId?.id == it?.id ? 'active' : ''}`}
                      key={ind}
                      onClick={() => selectTag(it)}
                    >{it?.title}</button>
                  )
                  )}
              </Slider>
            </div>
          </div>
          <div className="customTable allaccountsTable table-responsive scrollbox">
            <table className="table">
              <thead>
                <tr className="sticky">
                  <th className="sticky w80px" style={{ left: "0" }}>
                    Sl No
                  </th>
                  <th className="sticky w160px" >
                    Date
                  </th>
                  <th className="sticky 320px" >
                    File Name
                  </th>
                  <th className="sticky w160px" >
                    Lead Count
                  </th>
                  <th className="sticky w160px text-center" >
                    Admission Count
                  </th>
                  <th className="sticky w160px text-center" >
                    Call Done
                  </th>
                  {
                    user?.role == "admin" || (hasPermissionFor(2) && (user?.roles?.Sales == "admin" || user?.roles?.Sales == "admin-staff")) ?
                      <th className="text-center">Assign To</th> : null
                  }
                  {
                    user?.role == "admin" || (hasPermissionFor(2) && (user?.roles?.Sales == "admin" || user?.roles?.Sales == "admin-staff")) ?
                      <th className="text-center">Tag</th> : null
                  }
                  {
                    user?.role == "admin" || (hasPermissionFor(2) && (user?.roles?.Sales == "admin" || user?.roles?.Sales == "admin-staff")) ?
                      <th className="text-center">Action</th> : null
                  }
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
                        style={{ left: "80px" }}
                      >
                        {moment(listing?.created_at).format("DD-MM-YYYY")}
                      </td>
                      <td data-th="File Name" className="w320px">
                        <div className="td-file-name"> <Link to={`/user/leads?lead_title_id=${listing?.id}`}>{listing?.title}</Link></div>
                      </td>
                      <td data-th="Lead Count" className="w160px">
                        {listing?.lead_count}
                      </td>
                      <td data-th="Admission Count" className="w160px">
                        <div className="h3-with-icon justify-content-center">
                          <div style={{ width: 60, height: 60 }}>

                            <CircularProgressbar value={Number(listing?.admission_count * 100) / Number(listing?.lead_count)} text={`${listing?.admission_count}`} />


                          </div>
                          <button className="themeBtn icon-btn"
                            onClick={() => getAdmissionCount(listing)}
                          ><Refresh /></button>
                        </div>
                      </td>
                      <td data-th="Note Count" className="w160px">
                        {/* {listing?.note_count} */}
                        <div className="h3-with-icon justify-content-center">
                          <div style={{ width: 60, height: 60 }}>

                            <CircularProgressbar value={Number(listing?.note_count * 100) / Number(listing?.lead_count)} text={`${listing?.note_count}`} />


                          </div>

                        </div>
                      </td>
                      {
                        user?.role == "admin" || (hasPermissionFor(2) && (user?.roles?.Sales == "admin" || user?.roles?.Sales == "admin-staff")) ?
                          <td data-th="Assign To" className="w160px text-center">
                            <div className="tag-type-s3">
                              {
                                listing?.created_for?.first_name && listing?.created_for?.last_name &&

                                <div className="tag-box">
                                  {listing?.created_for?.first_name} {listing?.created_for?.last_name}
                                </div>
                              }
                            </div>
                          </td> : null}
                      {
                        user?.role == "admin" || (hasPermissionFor(2) && (user?.roles?.Sales == "admin" || user?.roles?.Sales == "admin-staff")) ?
                          <td data-th="Tag" className="w160px text-center">
                            <div className="tag-type-s1 justify-center">
                              {
                                listing?.lead_tag?.title &&

                                <div className="tag-box">
                                  {listing?.lead_tag?.title}
                                </div>
                              }
                            </div>
                          </td> : null}
                      {
                        user?.role == "admin" || (hasPermissionFor(2) && (user?.roles?.Sales == "admin" || user?.roles?.Sales == "admin-staff")) ?


                          <td className="actionTd w60px" data-th="Action">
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

                                      user?.role == "admin" || (hasPermissionFor(2) && (user?.roles?.Sales == "admin" || user?.roles?.Sales == "admin-staff")) ?

                                        <MenuItem
                                          onClick={() => {
                                            // setEditBatchDetails("true");
                                            setEditId(listing?.id);
                                            // setFormdata((prev) => ({
                                            //   ...prev,
                                            //   start_date: listing?.start_date,
                                            //   status: listing?.status,
                                            //   batch_type: listing?.batch_type,
                                            //   batch_id: listing?.batch_id,
                                            // }));
                                            setAssignModal(true);
                                            setAssignId(listing?.created_for?.id);
                                          }}
                                        >
                                          <Box className="text-container">
                                            Assign Leads
                                          </Box>
                                        </MenuItem> : null
                                    }
                                    {

                                      user?.role == "admin" || (hasPermissionFor(2) && (user?.roles?.Sales == "admin" || user?.roles?.Sales == "admin-staff")) ?

                                        <MenuItem
                                          onClick={() => {
                                            // setEditBatchDetails("true");
                                            setEditId(listing?.id);
                                            // setFormdata((prev) => ({
                                            //   ...prev,
                                            //   start_date: listing?.start_date,
                                            //   status: listing?.status,
                                            //   batch_type: listing?.batch_type,
                                            //   batch_id: listing?.batch_id,
                                            // }));
                                            setAddTagsModal(true);
                                            setTagId(listing?.lead_tag?.id);
                                          }}
                                        >
                                          <Box className="text-container">
                                            {listing?.lead_tag?.id ? "Update Tag" : "Add Tag"}
                                          </Box>
                                        </MenuItem> : null
                                    }
                                    {
                                      user?.role == "admin" &&

                                      <MenuItem onClick={() => {
                                        popUpForConfirmation(index, listing, "delete");
                                        popupState.close();
                                      }}
                                        className="for-delete"
                                      >
                                        <Box className="text-container">Delete</Box>
                                      </MenuItem>
                                    }
                                  </Menu>
                                </div>
                              )}
                            </PopupState>
                          </td> : null
                      }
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
      <Dialog
        open={assignModal}
        onClose={() => setAssignModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">Assign Leads</DialogTitle>
        <DialogContent>
          <div className="row">
            <div className="form-group">
              <label>Assign Lead</label>
              <select
                className="form-control"
                name="paymentMode"
                value={assignId}
                onChange={(e) => setAssignId(e.target.value)}
              >
                <option value={""}>--- Select Team Member ---</option>

                {staffList.length > 0 &&
                  staffList?.map((it, ind) => {
                    return (
                      <option key={ind} value={it?.id}>
                        {it?.first_name} {it?.last_name}
                      </option>
                    );
                  })}
              </select>
            </div>
          </div>
        </DialogContent>
        <DialogActions>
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

      <Dialog
        open={addTagModal}
        onClose={() => setAddTagsModal(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="theme-modal-s1"
      >
        <DialogTitle id="alert-dialog-title">Tags</DialogTitle>
        <DialogContent>
          <div className="row">
            <div className="form-group">
              <label>Tags</label>
              <Select
                name="paymentMode"
                options={tagOptions}
                value={tagOptions.find(option => option.value === tagId) || null}
                onChange={(selectedOption) => setTagId(selectedOption?.value || '')}
                placeholder="--- Select Tag ---"
                isClearable
                menuPosition="fixed"
              />
              {/* <select
                className="form-control"
                name="paymentMode"
                value={tagId}
                onChange={(e) => setTagId(e.target.value)}
              >
                <option value={""}>--- Select Tag ---</option>

                {tagsList.length > 0 &&
                  tagsList?.map((it, ind) => {
                    return (
                      <option key={ind} value={it?.id}>
                        {it?.title}
                      </option>
                    );
                  })}
              </select> */}
            </div>
          </div>
        </DialogContent>
        <DialogActions>
          <button
            className="themeBtnOutline"
            onClick={() => setAddTagsModal(false)}
          >
            Close
          </button>
          <button className="themeBtn" onClick={tagsHandler} autoFocus>
            {assignLoader ? (
              <Loader
                loaderWidth={"30px"}
                loaderHeight={"30px"}
                position={"relative"}
              />
            ) : (
              "Submit"
            )}
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
}
