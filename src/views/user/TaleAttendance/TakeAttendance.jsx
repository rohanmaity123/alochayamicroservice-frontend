import React, { useState, useEffect, useReducer } from "react";
import { Helmet } from "react-helmet";

import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import Reducer from "../../../services/Reducer";
import { useLocation, useNavigate } from "react-router-dom";
import ToastHot, { toast } from "react-hot-toast";
import { AddAttendance, AssignBatchToTeamMember, GetAttandanceList } from "../../../actions/mainAction";
import moment from "moment";
import { MdEditCalendar } from "react-icons/md";
import { LuSave } from "react-icons/lu";
import { useSelector } from "react-redux";
import {
  Tooltip
} from "@mui/material";
import DatePicker from "react-datepicker";
const initState = {
  searchTerm: "",
  SubscriptionsList: [],
  DateWiseBatch: [],
  DateWiseBatchTable: [],
  totalItem: "",
  loading: false,
  validate: false,
};

export default function TakeAttendance() {
  const { user } = useSelector((state) => state.user);
  const [state, dispatch] = useReducer(Reducer, initState);
  const location = useLocation();
  const datareceived = location.state;
  const navigator = useNavigate();
  // const [isError, setIsError] = useState(false)
  const [page, setPage] = React.useState(1);
  const [attendanceDate, setAttendanceDate] = useState("");
  const [minDate, setMindate] = useState("")
  const [listAttendance, setListAttendance] = useState("")
  const [attendanceChanges, setAttendanceChanges] = useState([]);
  const [showEditDate, setShowEditDate] = useState(false)
  const [editRowId, setEditRowId] = useState(null);
  const [editDateId, setEditDateId] = useState(null); // Currently edited date column
  const handleChange = (event, value) => {
    setPage(value);
  };
  const hasPermissionFor = (moduleName) => {
    return user?.permissions?.some(
      (item) => item.id === moduleName && item.permission === "Yes"
    );
  };
  useEffect(() => {
    if (user && user.role == 'admin-staff' && ((hasPermissionFor(1) && !user?.roles?.Admission?.includes('admin-staff')) || (hasPermissionFor(8) && !user?.roles?.Faculty?.includes('admin-staff')))) {
      setMindate(moment().format('YYYY-MM-DD'))
    }
  }, [user])
  useEffect(() => {
    getFilterwithPaginationList();
  }, [page]);
  const getAttendanceValue = (studentId, date) => {
    if (!date || !studentId) return "";

    // Check local changes first
    const localChange = attendanceChanges.find(
      (a) => a.admission_id === studentId && a.date === date
    );
    if (localChange) return localChange.status;

    // Fallback to server-fetched data
    const original = state.DateWiseBatch.find(
      (a) => a.admission_id === studentId && a.date === date
    );
    return original?.status || "";
  };

  const handleAttendanceChange = (admissionId, date, newStatus) => {
    console.log('first', admissionId, date, newStatus)
    const existingStatus = state.DateWiseBatch.find(
      (att) => att.admission_id === admissionId && att.date === date
    )?.status;
    console.log('existingStatus', existingStatus, newStatus)
    if (existingStatus !== newStatus) {
      setAttendanceChanges((prev) => {
        const updated = prev.filter(
          (item) => !(item.admission_id === admissionId && item.date === date)
        );
        return [
          ...updated,
          { admission_id: admissionId, date, status: newStatus }
        ];
      });
      console.log('attendanceChanges', attendanceChanges)
    }
  };



  const getFilterwithPaginationList = async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetAttandanceList(100000, page, datareceived?.id, datareceived?.admissionId);

    if (response && response.data) {
      // setIsError(true)

      if (response.data.status == 200) {
        // Apply logic to remove repeated dates for rendering
        let lastDate = "";
        const transformedList = response.data?.date_wise_batch.filter((entry) => {
          if (entry.date === lastDate) {
            return false; // remove this entry
          } else {
            lastDate = entry.date;
            return true; // keep this entry
          }
        });
        console.log('transformedList', transformedList)
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "SubscriptionsList", value: response.data.data },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "DateWiseBatch", value: response.data.date_wise_batch },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "DateWiseBatchTable", value: transformedList },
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
  const attandanceHandler = async () => {
    if (attendanceChanges.length === 0) {
      ToastHot.error("Please select attendance before saving");
      return;

    }
    const response = await AddAttendance({
      "batch_id": datareceived?.id,
      "attendences": attendanceChanges,

    });
    if (response && response.status === 200) {
      ToastHot.success("Assign successfull");
      setAttendanceChanges([]);
      setAttendanceDate("");
      getFilterwithPaginationList();
    } else {
      ToastHot.error("Something went wrong");
    }
  };
  const handleSave = () => {
    if (attendanceChanges.length > 0) {
      attandanceHandler();
      setAttendanceChanges([]);
    }
    setEditDateId(null);
  };
  const disabledDates = state.DateWiseBatchTable?.map((item) => new Date(item?.date));
  return (
    <>
      <Helmet>
        <title>Take Attendance</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Take Attendance {datareceived?.batch_id}</h3>
          </div>

        </div>
        <div className="listingMain">

          <div className="customTable allaccountsTable  scrollbox attendance-table">
            <table className="table">
              <thead>
                <tr className="sticky">
                  <th className="sticky wf80px" style={{ left: '0' }}>Sl No</th>
                  <th className="sticky wf160px" style={{ left: '80px' }}>Name</th>
                  <th className="sticky wf160px" style={{ left: '240px' }}>Phone Number</th>
                  <th className="sticky wf160px" style={{ left: '400px' }}>Collage</th>

                  <th className="sticky wf180px today" style={{ left: '560px' }}>
                    <div className="th-name-with-edit-action-btns">
                      {
                        showEditDate ?
                          // <input type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)}
                          //   max={moment().format('YYYY-MM-DD')}
                          //   min={minDate}
                          //   className="form-control"
                          // />
                          <DatePicker
                            selected={attendanceDate ? new Date(attendanceDate) : null}
                            onChange={(date) => setAttendanceDate(moment(date).format("YYYY-MM-DD"))}
                            maxDate={new Date()}
                            minDate={new Date(minDate)}
                            excludeDates={disabledDates}
                            className="form-control"
                            dateFormat="yyyy-MM-dd"
                            placeholderText="YYYY-MM-DD"
                            popperPlacement="bottom-end"
                            popperProps={{
                              positionFixed: true
                            }}
                          />
                          : <div>Take Attendance</div>
                      }
                      <>
                        {
                          !showEditDate ?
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
                            }} arrow title={"Edit"} >
                              <button onClick={() => setShowEditDate(true)} className="icon-btn"><MdEditCalendar /></button>
                            </Tooltip> : null
                          // :
                          // <Tooltip componentsProps={{
                          //   tooltip: {
                          //     sx: {
                          //       lineHeight: "20px",
                          //       fontSize: "13px",
                          //       bgcolor: '#080b1e',
                          //       '& .MuiTooltip-arrow': {
                          //         color: '#080b1e',
                          //       },
                          //     },
                          //   },
                          // }} arrow title={"Save"} >
                          //   <button onClick={() => {
                          //     setShowEditDate(false);
                          //     if (attendanceChanges.length > 0) {
                          //       attandanceHandler();
                          //     }
                          //   }} className="icon-btn"><LuSave /></button>
                          // </Tooltip>

                        }
                      </>

                    </div>
                  </th>
                  {
                    state.DateWiseBatchTable && state.DateWiseBatchTable?.length > 0
                    && state.DateWiseBatchTable?.map((listing, index) => {

                      return (
                        <th className="border-right" key={index}>
                          <div className="th-name-with-edit-action-btns">
                            {
                              editRowId?.id == listing?.id ?
                                <input type="date" value={listAttendance} onChange={(e) => setListAttendance(e.target.value)}
                                  max={moment().format('YYYY-MM-DD')}
                                  className="form-control"
                                />

                                : <div>{listing?.date}</div>
                            }

                            {/* {(user?.role == "admin" || user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff") && */}
                            <>
                              {
                                editDateId == listing.date ?
                                  // <Tooltip componentsProps={{
                                  //   tooltip: {
                                  //     sx: {
                                  //       lineHeight: "20px",
                                  //       fontSize: "13px",
                                  //       bgcolor: '#080b1e',
                                  //       '& .MuiTooltip-arrow': {
                                  //         color: '#080b1e',
                                  //       },
                                  //     },
                                  //   },
                                  // }} arrow title={"Save"} >
                                  //   <button onClick={() => { handleSave() }} className="icon-btn"><LuSave /></button>
                                  // </Tooltip>
                                  // :
                                  null :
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
                                  }} arrow title={"Edit"} >
                                    <button onClick={() => {
                                      setEditDateId(listing.date);
                                      setAttendanceChanges([]);
                                    }} className="icon-btn"><MdEditCalendar /></button>
                                  </Tooltip>



                              }
                            </>
                            {/* } */}
                          </div>
                        </th>
                      )
                    })
                  }
                </tr>
              </thead>
              <tbody>
                {

                  state.SubscriptionsList && state.SubscriptionsList.length > 0 &&
                  state.SubscriptionsList.map((listing, index) => {
                    return (
                      <tr key={index}>
                        <td className="wf80px sticky position-left-0">{index + 1}</td>
                        <td className="wf160px sticky prewrap-text" style={{ left: '80px' }}>{listing?.name}</td>
                        <td className="sticky wf160px" style={{ left: '240px' }}>{listing?.phone}</td>
                        <td className="sticky wf160px" style={{ left: '400px' }}>{listing?.college?.name}</td>
                        <td className="sticky wf180px today" style={{ left: '560px' }}>
                          <div className="d-flex justify-center">
                            <div className="td-single-input">
                              <select name="" id=""
                                value={getAttendanceValue(listing.id, attendanceDate)}
                                className="form-control"
                                disabled={attendanceDate ? false : true}
                                onChange={(e) => {
                                  if (attendanceDate) {
                                    handleAttendanceChange(listing?.id, attendanceDate, e.target.value)
                                  } else {
                                    ToastHot.error("Please select a date first");
                                  }
                                }}>
                                <option value={""}>Select</option>
                                <option value="P">Present</option>
                                <option value="A">Absent</option>
                                <option value="O">Present Online</option>
                              </select>
                            </div>
                          </div>

                        </td>
                        {
                          state.DateWiseBatchTable && state.DateWiseBatchTable?.length > 0
                          && state.DateWiseBatchTable?.map((dateObj, dateIndex) => {
                            const isEditing = editDateId === dateObj.date;
                            const attendance = state.DateWiseBatch.find(
                              (att) =>
                                att.admission_id === listing.id &&
                                att.date === dateObj.date
                            );
                            return (
                              <td key={dateIndex} className="border-right text-center">
                                {isEditing ? (
                                  <div className="d-flex justify-center">
                                    <div className="td-single-input">
                                      <select
                                        className="form-control"
                                        value={
                                          attendanceChanges.find(
                                            (a) => a.admission_id === listing.id && a.date === dateObj.date
                                          )?.status.toUpperCase() || attendance?.status || ""
                                        }

                                        onChange={(e) =>
                                          handleAttendanceChange(listing.id, dateObj.date, e.target.value)
                                        }
                                      >
                                        <option value="">Select</option>
                                        <option value="P">Present</option>
                                        <option value="A">Absent</option>
                                        <option value="O">Present Online</option>
                                      </select>
                                    </div>
                                  </div>
                                ) : (
                                  attendance?.status === "P" ? "Present" :
                                    attendance?.status === "A" ? "Absent" :
                                      attendance?.status === "O" ? "Present Online" : "Not Taken"
                                )}
                              </td>
                            )
                          })
                        }


                      </tr>
                    )
                  })
                }

              </tbody>
              <tfoot>
                <tr className="sticky">
                  <th className="sticky wf80px" style={{ left: '0' }}>Sl No</th>
                  <th className="sticky wf160px" style={{ left: '80px' }}>Name</th>
                  <th className="sticky wf160px" style={{ left: '240px' }}>Phone Number</th>
                  <th className="sticky wf160px" style={{ left: '400px' }}>Collage</th>

                  <th className="sticky wf180px today" style={{ left: '560px' }}>
                    <div className="th-name-with-edit-action-btns">



                      <>
                        {
                          showEditDate ?

                            <div className="tfoot-action-buttons">
                              <button onClick={() => {
                                setShowEditDate(false);
                                if (attendanceChanges.length > 0) {
                                  attandanceHandler();
                                }
                              }} className="themeBtn action-btns">Save</button>
                              <button className="themeBtn-red action-btns" onClick={() => { setShowEditDate(false); setAttendanceDate("") }}>Cancel</button>
                            </div>
                            : null
                        }
                      </>

                    </div>
                  </th>
                  {
                    state.DateWiseBatchTable && state.DateWiseBatchTable?.length > 0
                    && state.DateWiseBatchTable?.map((listing, index) => {

                      return (
                        <th className="sticky-bottom-0" key={index}>
                          <div className="th-name-with-edit-action-btns">
                            <>
                              {
                                editDateId == listing.date ?

                                  <button onClick={() => { handleSave() }} className="themeBtn action-btns">Save</button> : null




                              }
                              {editDateId == listing.date ? <button className="themeBtn-red action-btns" onClick={() => setEditDateId(null)}>Cancel</button> : null}

                            </>
                          </div>
                        </th>
                      )
                    })
                  }
                </tr>
              </tfoot>
            </table>
          </div>


          {/* <div className="tablePagination-button-actions">
              {(user?.role == "admin" || user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff") &&
                <>
                  <button type="button" className="themeBtn" onClick={() => {
                    setShowEditDate(false);
                    if (attendanceChanges.length > 0) {
                      attandanceHandler();
                    }
                  }}>Save</button>
                  <button type="button" onClick={() => setShowEditDate(true)} className="themeBtn">Update</button>

                </>}
            </div> */}

        </div>

      </div>
    </>
  );
}
