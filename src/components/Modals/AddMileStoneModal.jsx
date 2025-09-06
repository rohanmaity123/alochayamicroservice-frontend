import React, { useEffect, useReducer, useState } from "react";
import useGlobalStore from "../../hooks/useGlobalStore";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import ToastHot, { toast } from "react-hot-toast";
import DialogTitle from "@mui/material/DialogTitle";
import { RiCloseLargeFill } from "react-icons/ri";
import Reducer from "../../services/Reducer";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import Validator from "../../utils/Validation";
import { AddNoteFromAdmission, AddNoteFromLead, CreateMilestoneData, GetLeadNoteList, GetNoteList, GetStatusListNots } from "../../actions/mainAction";
import { Avatar } from "@mui/material";
import moment from "moment";

const initState = {
  title: "",
  description: "",
  amount: "",
  loading: false,
  validate: false,
};
const generalState = {
  titleErrBlank: false,
  descriptionErrBlank: false,
  amountErrBlank: false,
};
const AddMilestoneModal = ({ admissionData, getNote, recordType, calbackfunc }) => {
  const [state, dispatch] = useReducer(Reducer, initState);
  const [stateForErr, dispatchForErr] = useReducer(Reducer, generalState);
  const { TOGGLE_ADD_MILESTONE_MODAL, toggleForModal } = useGlobalStore();

  const handleClose = () => toggleForModal("TOGGLE_ADD_MILESTONE_MODAL"); //dispatch({ type: 'TOGGLE_ADD_MILESTONE_MODAL' });
  const handleNotClose = () => console.log("Not Close Modal");

  const [noteList, setNoteData] = useState([]);
  const [statusList, setStatusList] = useState([]);


  useEffect(() => {
    admissionData?.id && getStatusList();
  }, [admissionData]);

  const getStatusList = async () => {
    const response = await GetNoteList({ recordType: recordType });;
    if (response && response.data) {
      if (response.data.status === 200) {
        if (response?.data?.data) {
          setStatusList(response?.data?.data);
        }
      } else {
      }
    } else {
      console.log("error");
    }
  };
  const getData = (e) => {
    if (e.target.name === "title") {
      if (!Validator.text(e.target.value)) {
        dispatchForErr({
          type: "VALIDATECHECK",
          payload: { name: "titleErrBlank", value: true },
        });
      } else {
        dispatchForErr({
          type: "VALIDATECHECK",
          payload: { name: "titleErrBlank", value: false },
        });
      }
    }
    if (e.target.name === "followUpDate") {
      if (!Validator.text(e.target.value)) {
        dispatchForErr({
          type: "VALIDATECHECK",
          payload: { name: "followUpDateErrBlank", value: true },
        });
      } else {
        dispatchForErr({
          type: "VALIDATECHECK",
          payload: { name: "followUpDateErrBlank", value: false },
        });
      }
    }
    if (e.target.name === "amount") {
      if (!Validator.text(e.target.value)) {
        dispatchForErr({
          type: "VALIDATECHECK",
          payload: { name: "amountErrBlank", value: true },
        });
      } else {
        dispatchForErr({
          type: "VALIDATECHECK",
          payload: { name: "amountErrBlank", value: false },
        });
      }
    }
    dispatch({ type: "ONCHANGE", payload: e });
  };
  const getEditor = (e) => {
    if (!Validator.text(e)) {
      dispatchForErr({
        type: "VALIDATECHECK",
        payload: { name: "descriptionErrBlank", value: true },
      });
    } else {
      dispatchForErr({
        type: "VALIDATECHECK",
        payload: { name: "descriptionErrBlank", value: false },
      });
    }

    dispatch({ type: "SETDATA", payload: { name: "description", value: e } });
  };

  const getValidation = () => {
    return new Promise((resolve, reject) => {
      if (Validator.text(state.title) && Validator.text(state.description)) {
        resolve(true);
      } else {
        if (!Validator.text(state.title)) {
          dispatchForErr({
            type: "VALIDATECHECK",
            payload: { name: "titleErrBlank", value: true },
          });
        }

        if (!Validator.text(state.description)) {
          dispatchForErr({
            type: "VALIDATECHECK",
            payload: { name: "descriptionErrBlank", value: true },
          });
          console.log("lastname");
        }
        if (!Validator.text(state.amount)) {
          dispatchForErr({
            type: "VALIDATECHECK",
            payload: { name: "amountErrBlank", value: true },
          });
          console.log("lastname");
        }
        resolve(false);
      }
    });
  };
  const addUpdateMember = async (e) => {
    e.preventDefault();
    let validationStatus = await getValidation();
    if (validationStatus) {
      let response = "";
      let payload = "";
      if (state.editId) {
        payload = {
          lead_note_id: state.editId ? state.editId : undefined,
          lead_id: admissionData?.id ?? "",
          note_id: state.title,
          note: state.description,
          follow_up_date: state.followUpDate,
        };
        dispatch({ type: "LOAD", payload: true });

        response = ""; //await UpdateUserAccount(payload);
      } else {
        payload = {
          project_id: admissionData?.id ?? "",
          note_master_id: state.title,
          deadline: state.followUpDate,
          description: state.description,
          amount: state.amount
        };
        dispatch({ type: "LOAD", payload: true });
        response = await CreateMilestoneData(payload);
      }
      if (response?.status === 200) {
        if (response.data.status === 200 && response.data.data !== null) {
          dispatch({ type: "LOAD", payload: false });
          if (state.editId) {
            ToastHot.success("Note successfully edited.");
          } else {
            ToastHot.success("Note added successfully.");
          }
          handleClose()

          dispatch({ type: "RESET", payload: initState });
          calbackfunc && calbackfunc(); //From Payment List
        } else {
          dispatch({ type: "LOAD", payload: false });
        }
      } else {
        dispatch({ type: "LOAD", payload: false });
      }
    }
  };

  return (
    <>
      <Dialog
        open={TOGGLE_ADD_MILESTONE_MODAL}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="theme-modal-s1"
      >
        <div className="theme-modal-header">
          <DialogTitle id="alert-dialog-title" className="dialog-title">
            Milestone
          </DialogTitle>
          <button className="close" onClick={() => handleClose()}>
            <RiCloseLargeFill />
          </button>
        </div>
        <DialogContent className="theme-modal-body">
          <div className="row">
            <div className="col-12 col-md-12">
              <div className="form-group">
                <label>Title</label>
                <select
                  className="form-control"
                  name="title"
                  value={state.title}
                  onChange={getData}
                >
                  <option value={""}>Select...</option>
                  {/* <option value={"CNR"}>CNR</option>
                  <option value={"TODAY"}>TODAY</option>
                  <option value={"TOMORROW"}>TOMORROW</option>
                  <option value={"ASAP"}>ASAP</option>
                  <option value={"OTHERS"}>OTHERS</option> */}
                  {statusList?.length > 0 &&
                    statusList.map((data, index) => (
                      <option key={index} value={data?.id}>
                        {data?.title}
                      </option>
                    ))}
                </select>
                {stateForErr.titleErrBlank && (
                  <p className="error-msg">Title is required.</p>
                )}
              </div>
            </div>
            <div className="col-xs-12">
              <div className="mb-3">
                <label>Amount</label>
                <input
                  type="number"
                  className="form-control"
                  name="amount"
                  value={state.amount}
                  min={moment().format("YYYY-MM-DD")}
                  onChange={getData}
                />
              </div>
              {stateForErr.amountErrBlank && (
                <p className="error-msg">Amount is required.</p>
              )}
            </div>
            <div className="col-xs-12">
              <div className="mb-3">
                <label>Deadline</label>
                <input
                  type="date"
                  className="form-control"
                  name="followUpDate"
                  value={state.followUpDate}
                  // min={moment().format("YYYY-MM-DD")}
                  onChange={getData}
                />
              </div>
              {stateForErr.followUpDateErrBlank && (
                <p className="error-msg">Deadline is required.</p>
              )}
            </div>
            <div className="col-12 col-md-12">
              <div className="form-group">
                <label>Description</label>
                <ReactQuill value={state.description} onChange={getEditor} />
                {stateForErr.descriptionErrBlank && (
                  <p className="error-msg">Description is required.</p>
                )}
              </div>
            </div>
          </div>
          <div className="theme-modal-footer">
            {/* <button
              className="themeBtnOutline"
              onClick={() => handleClose()}
            >
              Close
            </button> */}
            <button
              className="themeBtn"
              onClick={addUpdateMember}
              disabled={state.loading}
            >
              Add Milestone
            </button>
          </div>

          {/* <div className="note-preview-wrapper">
            <h3>Notes</h3>
            <div className="note-lists">
              {noteList?.length > 0 &&
                noteList.map((data) => (
                  <div className='note-col'>
                    <div className='note-box'>
                      <div className='text-col'>
                        <h4>Title:</h4>
                        <p>{data.title}</p>
                      </div>
                      <div className='text-col'>
                        <h4>Note:</h4>
                        <p dangerouslySetInnerHTML={{ __html: data.note }}></p>
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>
          </div> */}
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
                        <h5>
                          {moment(data?.created_at).format(
                            "MMMM Do YYYY, h:mm a"
                          )}{" "}
                          By{" "}
                          <a href="#">
                            {data?.user?.first_name} {data?.user?.last_name}{" "}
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
                    <p dangerouslySetInnerHTML={{ __html: data.note }}></p>
                  </div>
                </div>
              </div>
            ))}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AddMilestoneModal;
