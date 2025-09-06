import React, { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { CreateB2BExecutionInvoice, DetailsB2BInvoice } from "../../../actions/mainAction";
import { Modal } from "react-bootstrap";
import { IoClose } from "react-icons/io5";
import DatePicker from "react-datepicker";
import moment from "moment";
import { Tooltip } from "@mui/material";
import { DownloadOutlined } from "@mui/icons-material";
import { Link } from "react-router-dom";

export default function DetailsB2b() {

  const { state } = useLocation()

  const [isLoading, setLoading] = useState(false);
  const [details, setDetails] = useState(null);

  const [execution, setExecution] = useState({
    show: false,
    work_order_detail_id: null,
    remaining_hours: 0,
    execution_details: {
      date: new Date(),
      hours: ""
    }
  })
  const handleClose = () => {
    setExecution({
      show: false,
      work_order_detail_id: null,
      remaining_hours: 0,
      execution_details: {
        date: new Date(),
        hours: ""
      }
    })
  }

  const handleOpen = (item) => {
    setExecution({
      show: true,
      work_order_detail_id: item.id,
      remaining_hours: item?.remaining_hours ? Number(item?.remaining_hours) : item?.hours,
      execution_details: {
        date: moment().format("YYYY-MM-DD"),
        hours: ""
      }
    })
  }

  const onChangeHandler = (value, type) => {
    if (type === 'date') {
      setExecution((prev) => ({ ...prev, execution_details: { ...prev.execution_details, date: moment(value).format("YYYY-MM-DD") } }))
    } else {
      setExecution((prev) => ({ ...prev, execution_details: { ...prev.execution_details, [type]: value } }))
    }
  }

  const getDetails = useCallback(() => {
    setLoading(true)
    DetailsB2BInvoice(state.details).then((details) => {
      if (details.data) {
        console.log(details.data)
        setDetails(details.data)
      }
      setLoading(false)
    }).catch((error) => {
      console.log("error", error)
      setLoading(true)
    })
  }, [state])

  useEffect(() => {
    if (state.details) {
      getDetails()
    }
  }, [getDetails, state])

  const addExecution = () => {
    // Add execution here
    CreateB2BExecutionInvoice({
      work_order_detail_id: execution.work_order_detail_id,
      total_execution: execution.execution_details.hours,
      remaining_hours: execution.remaining_hours - execution.execution_details.hours,
      execution_details: [
        {
          date: execution.execution_details.date,
          hours: execution.execution_details.hours
        }
      ]
    }).then((details) => {
      if (details.data) {
        getDetails()
      }
      setLoading(false)
    }).catch((error) => {
      console.log("error", error)
      setLoading(true)
    })
  }

  return (
    <div className="dashboard-main">
      <div className="title">
        <div className="left">
          <h3>B2b Details</h3>
        </div>
      </div>
      <div className="addSemesterPage b2b-details-sec">

        <div className="addSemesterInner">
          <div className="headerpart">
            <div className="text-with-value-lists1">
              <div className="list-item">
                <h5>Date: <b>{details?.date}</b></h5>
              </div>
              <div className="list-item">
                <h5>College Name: <b className="text-capitalize">{details?.college?.name}</b></h5>
              </div>
              <div className="list-item">
                <h5>Stream: <b>{details?.stream?.name}</b></h5>
              </div>
            </div>
            <div className="status active">
              <span>{details?.work_order_status == 3 ? "Completed" : details?.work_order_status == 2 ? "Ongoing" : "Upcoming"}</span>
            </div>
          </div>
          <div>
            <div className="customTable table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Rate</th>
                    <th>Hours</th>
                    <th>Total Value</th>
                    <th>Total Execution</th>
                    <th>Remaining Hours</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {
                    details?.details?.map((item) => (
                      <>
                        <tr key={item.id}>
                          <td className="text-capitalize">{item.subject}</td>
                          <td>{item.rate}</td>
                          <td>{item.hours}</td>
                          <td>{item.total_value}</td>
                          <td>{item?.total_execution || '--'}</td>
                          <td>{item?.remaining_hours || '--'}</td>
                          <td className="actionTd w60px" data-th="Action">
                            {
                              (!item?.remaining_hours || item?.remaining_hours > 0) ? (
                                <div className="td-btn-actions">
                                  <button type="button" onClick={() => handleOpen(item)} className="td-btn themeBtn">Add Execution</button>
                                </div>
                              ) : '--'
                            }
                          </td>
                        </tr>
                        {
                          item.executions?.map((execution) => (
                            <tr key={execution.id}>
                              <td colSpan={'3'} className="sub-table">
                                <table className="table">
                                  <thead>
                                    <tr>
                                      <th>Date</th>
                                      <th>Hours</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr>
                                      <td>{execution?.date}</td>
                                      <td>{execution?.hours}</td>
                                    </tr>
                                  </tbody>
                                </table>
                              </td>
                            </tr>
                          ))
                        }
                      </>
                    ))
                  }
                </tbody>
              </table>
            </div>
            <div className="text-with-value-lists2">
              <div className="list-item">
                <h4>Get Work Order : <b>{details?.work_order == 0 ? 'No' : 'Yes'}{' '}
                  {
                    details?.work_order == 1 && details?.file &&
                    <img src={details?.file} style={{ height: '100px', width: '100px' }} />
                  }
                  {
                    details?.work_order == 1 &&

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
                    }} arrow title={"Download"} >
                      <Link
                        className="themeBtn icon-btn"
                        to={details?.file}
                        target="_blank"
                      >
                        <DownloadOutlined />
                      </Link></Tooltip>
                  }
                </b></h4>


              </div>

              <div className="list-item">
                <h4>Hour of execution : <b className="text-capitalize">{details?.hour_of_execution}hr</b></h4>
              </div>
              <div className="list-item">
                <h4>Total Value : <b>{details?.total_value}</b></h4>
              </div>
              <div className="list-item">
                <h4>Remarks : <b>{details?.remarks}</b></h4>
              </div>
            </div>
          </div>
        </div>

        <Modal show={execution.show} onHide={handleClose} aria-labelledby="contained-modal-title-vcenter" backdrop='static' keyboard={false} centered className="customModal1">
          <Modal.Header>
            <h5>Add Execution</h5>
            <button type="button" className="customModal1-close" onClick={handleClose}>
              <IoClose />
            </button>
          </Modal.Header>
          <Modal.Body>
            <div className="row">
              <div className="col-12">
                <div className="form-group">
                  <label className="d-block">Date</label>
                  <div className="datePicker-full-width">
                    <DatePicker className="startDate form-control" onChange={(date) => onChangeHandler(date, 'date')} dateFormat="YYYY-MM-DD" value={execution.execution_details.date} peekNextMonth showMonthDropdown showYearDropdown dropdownMode="select" selectsStart minDate={new Date()} />
                  </div>
                </div><div className="col-12">
                  <div className="form-group">
                    <label className="d-block">Hours</label>
                    <input type="number" min={0} max={execution.remaining_hours} className="form-control" value={execution.execution_details.hours} onChange={(event) => onChangeHandler(event.target.value, 'hours')} />
                  </div>
                </div>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="justify-content-center">
            <button type="button" className="themeBtn" onClick={addExecution}>Add Execution</button>
          </Modal.Footer>
        </Modal>
      </div>
    </div>
  );
}
