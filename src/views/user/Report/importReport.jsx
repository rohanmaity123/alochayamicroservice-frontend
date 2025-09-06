import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { getYearsArray, handelError } from "../../../helpers/common";
import { ZodError } from "zod";
import { admissionFormValidate } from "../../../validation/admitionFormValidate";
import {
  AdmissionFormHandler,
  DeleteExcelData,
  GetCollegeList,
  GetCourseList,
  GetDraftLeadExcel,
  GetLeadExcel,
  GetSemesterList,
  GetStreamList,
  postLeadExcel,
  publishLeads,
} from "../../../actions/mainAction";
import Loader from "../../../utils/Loader";
import toast from "react-hot-toast";
import {
  Alert,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Menu,
  MenuItem,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import PopupState, { bindMenu, bindTrigger } from "material-ui-popup-state";
import { HiDotsVertical } from "react-icons/hi";
import { Button } from "@mui/material";
import * as XLSX from "xlsx";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import { confirmAlert } from "react-confirm-alert";

const ImportReport = () => {
  const [excelData, setExcelData] = useState([]);
  const [duplicateData, setDuplicateData] = useState([]);

  const [files, setFiles] = useState(null);
  const [step, setStep] = useState(1);
  const [page, setPage] = React.useState(1);
  const [totaCount, setTotalCount] = useState(0);
  const [isLeadUploaded, setIsLeadUploaded] = useState(false)
  const [fileName, setFileName] = useState("")
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    console.log("ranjan", e.target.files);
    const formData = new FormData();

    formData.append("file", e.target.files[0]);

    const response = await postLeadExcel(formData);

    if (response?.data?.status === 200) {
      toast.success(response?.data?.message);
      setIsLeadUploaded(true)
    } else {
      setIsLeadUploaded(false)
    }
    setFiles(file);
    // const reader = new FileReader();

    // reader.onload = (evt) => {
    //   const binaryStr = evt.target.result;

    //   // Read workbook
    //   const workbook = XLSX.read(binaryStr, { type: "binary" });

    //   // Assume first sheet
    //   const sheetName = workbook.SheetNames[0];
    //   const sheet = workbook.Sheets[sheetName];

    //   // Convert sheet to JSON
    //   const data = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    //   setExcelData(data);
    // };

    // reader.readAsBinaryString(file);
  };

  const getLeadExcelData = async () => {
    const response = await GetDraftLeadExcel({
      page: page,
      limit: 100000,
    });
    if (response?.data?.status === 200) {
      setExcelData(response.data.normalLeads);
      setDuplicateData(response.data.duplicateLeads);
      setTotalCount(response.data.totalCount);
    }
  };
  const handlePublish = async () => {
    const response = await publishLeads({
      lead_ids: excelData.map((item) => item.id),
      title: fileName,
    });
    if (response?.data?.status === 200) {
      toast.success(response?.data?.message);
      setStep(4);
    } else {
      toast.error(response?.data?.message);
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

    const response = await DeleteExcelData({ lead_id: delId });
    if (response && response.status === 200) {
      toast.success("Data has been successfully deleted.");
      getLeadExcelData();
    } else {
      toast.error("Something went wrong");
    }
  };

  useEffect(() => {
    if (step === 3) {
      getLeadExcelData();
    }
  }, [step, page]);

  const handleChange = (event, value) => {
    setPage(value);
  };
  useEffect(() => {
    getLeadExcelData();
  }, [])
  return (
    <>
      <Helmet>
        <title>Admission Form</title>
      </Helmet>
      <div className="dashboard-main admissionForm-wrapper-sec">
        <div class="page-header-s1">
          <div class="left">
            <h3>Report</h3>
          </div>
        </div>
        {/* start: step 1 */}

        <div className="importData-secInner">
          <div className="importData-container for-setpCounter">
            <div className="custom-s1-setpCounter">
              <ul>
                <li
                  className={
                    step === 1 || step === 2 || step === 3 || step === 4 ? "completed" : ""
                  }
                >
                  <span>1</span>
                  <p>Start</p>
                </li>
                <li className={step === 2 || step === 3 || step === 4 ? "completed" : ""}>
                  <span>2</span>
                  <p>Import</p>
                </li>
                <li className={step === 3 || step === 4 ? "completed" : ""}>
                  <span>3</span>
                  <p>Review</p>
                </li>
                <li className={step === 4 ? "completed" : ""}>
                  <span>4</span>
                  <p>Publish</p>
                </li>
              </ul>
            </div>
          </div>
          {step === 1 && (
            <>
              <div className="importData-body">
                <div className="importData-container">
                  <div className="import-pickup-type-selector-lists">
                    <div
                      className="import-pickup-type-selector-item"
                      onClick={() => setStep(2)}
                    >
                      <input
                        type="checkbox"
                        className="select-controller checked"
                        name="isStartNewImport"
                        defaultValue="true"
                        defaultChecked
                      />
                      <div className="import-pickup-type-selector-box">
                        <div className="icon-container">
                          <img src="/images/import-tool.svg" alt="" />
                        </div>
                        <div className="text-container">
                          <h5>Start New Import</h5>
                          <p>
                            Select this option if you want to begin a completely
                            new import process and create a new set of cases and
                            people entries
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className={`${excelData.length === 0 && duplicateData.length === 0 ? 'disabled-card' : ''} import-pickup-type-selector-item`}
                      onClick={() => setStep(3)}
                    >
                      <input
                        type="checkbox"
                        className="select-controller checked"
                        name="isStartNewImport"
                        disabled={excelData.length === 0 && duplicateData.length === 0}

                        defaultValue="true"
                      />
                      <div className="import-pickup-type-selector-box">
                        <div className="icon-container">
                          <img src="/images/import-tool.svg" alt="" />
                        </div>
                        <div className="text-container">
                          <h5>Pick Up from Last Import</h5>
                          <p>
                            Select this option if you want to continue with the
                            import process from where you left off in the last
                            import. This will load the data from the previous
                            import and allow you to make any necessary updates
                            or additions before completing the import
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="importData-footer">
                <div className="right-action">
                  <div className="submit-btns" />
                </div>
              </div>
            </>
          )}
        </div>
        {/* end: step 1 */}

        {/* start: step 2 */}
        <div className="importData-secInner">
          {/* <div className="importData-container for-setpCounter">
                        <div className="custom-s1-setpCounter">
                            <ul>
                                <li className="completed">
                                    <span>1</span>
                                    <p>Start</p>
                                </li>
                                <li className="active">
                                    <span>2</span>
                                    <p>Import</p>
                                </li>
                                <li className>
                                    <span>3</span>
                                    <p>Review</p>
                                </li>
                                <li className>
                                    <span>4</span>
                                    <p>Publish</p>
                                </li>
                            </ul>
                        </div>
                    </div> */}
          {step === 2 && (
            <>
              <div className="importData-body">
                <div className="importData-container">
                  <div className="importData-step1">
                    <div className="left-div">
                      <div className="common-top-heading">
                        <h2>Upload a file with contacts</h2>
                      </div>
                      <div className="row">
                        <div className="col-12 col-md-12">
                          <div className="form-group">
                            <div className="custom-browse-uploader-s1">
                              <img
                                src="/images/custom-browse-uploader-s1.svg"
                                className="icon-img"
                                alt=""
                              />
                              <button className="custom-TextBtn-skyblue browse-btn">
                                {files
                                  ? files?.name
                                  : "Drag & Drop Your Upload Sheet or Browse"}
                                <input
                                  type="file"
                                  accept=".xlsx"
                                  onChange={handleFileUpload}
                                />{" "}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="col-12 col-md-12">
                          <div className="form-group">
                            <label>File Name</label>
                            <input type="text" class="form-control" name="fileName"
                              value={fileName}
                              placeholder="Enter File Name"
                              onChange={(e) => setFileName(e.target.value)} />

                          </div>
                        </div>

                      </div>
                    </div>
                    <div className="right-div">
                      <div className="importData-accordian-faq">
                        <div className="div-col show">
                          <div className="caf-header">
                            <div className="arow-icon">
                              <i
                                className="fa fa-angle-right"
                                aria-hidden="true"
                              />
                            </div>
                            <button type="button">
                              Generate the sample template
                            </button>
                          </div>
                          <div className="caf-content">
                            <p>
                              Download a customized upload sheet template that
                              includes your specific account fields, along with
                              reference lists for people types, case types,
                              stages, charges, and more.
                            </p>
                            <button
                              type="button"
                              className="csutom-light-blue download-btn"
                            >
                              Generate Template{" "}
                              <i
                                className="fa fa-cloud-download"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="importData-footer">
                <div className="left-action">
                  <button
                    type="button"
                    className="custom-TextBtn-skyblue"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </button>
                </div>
                <div className="right-action">
                  <div className="submit-btns">
                    <button
                      type="button"
                      className="custom-btn-skyblue"
                      onClick={() => setStep(3)}
                      disabled={!isLeadUploaded}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        {/* end: step 2 */}

        {/* start: step 3 */}
        <div className="importData-secInner">
          {/* <div className="importData-container for-setpCounter">
                        <div className="custom-s1-setpCounter">
                            <ul>
                                <li className="completed">
                                    <span>1</span>
                                    <p>Start</p>
                                </li>
                                <li className="completed">
                                    <span>2</span>
                                    <p>Import</p>
                                </li>
                                <li className="active">
                                    <span>3</span>
                                    <p>Review</p>
                                </li>
                                <li className>
                                    <span>4</span>
                                    <p>Publish</p>
                                </li>
                            </ul>
                        </div>
                    </div> */}
          {step === 3 && (
            <>
              <div className="importData-body">
                <div className="importData-step2">
                  <div className="common-top-heading">
                    <h2>{fileName}</h2>
                  </div>
                  <div className="cases-table-list">
                    <div className="custom-white-card box-shadow-none p-0 border-0">
                      <div className="expense-lists">
                        <div className="expense-col">
                          <div className="invoice-table-header">
                            <div className="lediv">
                              <figure>
                                <figcaption className="pl-0">
                                  <h3>
                                    Imported Leads{" "}
                                    <small className="couonter-no">
                                      {excelData && excelData.length}
                                    </small>
                                  </h3>
                                </figcaption>
                              </figure>
                            </div>
                            <div className="rgdiv">
                              <button className="circle-btn updown-btn up custom-tooltip1 left-dir">
                                <img src="/images/down-arrow.svg" alt="" />
                                <div className="custom-tooltip-container">
                                  Collapse
                                </div>
                              </button>
                            </div>
                          </div>

                          <>
                            <div className="customTable allaccountsTable table-responsive scrollbox">
                              <table className="table">
                                <thead>
                                  <tr>
                                    <th>Sl No</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>College</th>
                                    <th>Session</th>
                                    <th>Stream</th>
                                    <th>Semester Year</th>
                                    <th>Year of Passing</th>
                                    <th className="text-left">Action</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {excelData?.map((item, index) => (
                                    <tr key={index}>
                                      <td
                                        className="w200px prewrap-text"
                                        data-th="Sl No"
                                      >
                                        {index + 1}
                                      </td>
                                      <td data-th="Name" className=" w320px">
                                        {item.name}
                                      </td>
                                      <td data-th="Email" className=" w320px">
                                        {item.email}
                                      </td>
                                      <td data-th="Phone" className=" w320px">
                                        {item.phone}
                                      </td>
                                      <td data-th="College" className=" w320px">
                                        {item?.college?.name}
                                      </td>
                                      <td data-th="Session" className=" w320px">
                                        {item.session}
                                      </td>
                                      <td data-th="Stream" className=" w320px">
                                        {item?.stream?.name}
                                      </td>
                                      <td
                                        data-th="Semester Year"
                                        className=" w320px"
                                      >
                                        {item.year}
                                      </td>
                                      <td
                                        data-th="Year of Passing"
                                        className=" w320px"
                                      >
                                        {item.year_of_pass}
                                      </td>
                                      <td
                                        className="actionTd w60px"
                                        data-th="Action"
                                      >
                                        <PopupState
                                          variant="popover"
                                          popupId={`popup-${index}`}
                                        >
                                          {(popupState) => (
                                            <div className="more-dropdown">
                                              <Button
                                                type="button"
                                                className="icon-btn"
                                                {...bindTrigger(popupState)}
                                              >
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
                                                <MenuItem onClick={() => {
                                                  popUpForConfirmation(
                                                    index,
                                                    item,
                                                    "delete"
                                                  );
                                                }}>
                                                  <Box className="text-container">
                                                    Delete
                                                  </Box>
                                                </MenuItem>

                                              </Menu>
                                            </div>
                                          )}
                                        </PopupState>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                                {/* {excelData && excelData.length > 0 && (
                                  <div className="tablePagination">
                                    <div className="left">
                                      <p>
                                        Results{" "}
                                        {page !== 1 ? page * 10 - 9 : page} -{" "}
                                        {totaCount > page * 10
                                          ? page * 10
                                          : totaCount}{" "}
                                        of {totaCount}
                                      </p>
                                    </div>
                                    <div className="right">
                                      <div className="paginationNavigation">
                                        <nav aria-label="Page navigation example">
                                          <Stack spacing={2}>
                                            <Pagination
                                              count={
                                                parseInt(totaCount % 10) === 0
                                                  ? parseInt(totaCount / 10)
                                                  : parseInt(totaCount / 10 + 1)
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
                                )}{" "} */}
                              </table>
                            </div>
                          </>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="cases-table-list">
                    <div className="custom-white-card box-shadow-none p-0 border-0">
                      <div className="expense-lists">
                        <div className="expense-col">
                          <div className="invoice-table-header">
                            <div className="lediv">
                              <figure>
                                <figcaption className="pl-0">
                                  <h3>
                                    Duplicate Import{" "}
                                    <small className="couonter-no">
                                      {duplicateData && duplicateData.length}
                                    </small>
                                  </h3>
                                </figcaption>
                              </figure>
                            </div>
                            <div className="rgdiv">
                              <button className="circle-btn updown-btn up custom-tooltip1 left-dir">
                                <img src="/images/down-arrow.svg" alt="" />
                                <div className="custom-tooltip-container">
                                  Collapse
                                </div>
                              </button>
                            </div>
                          </div>

                          <>
                            <div className="customTable allaccountsTable table-responsive scrollbox">
                              <table className="table">
                                <thead>
                                  <tr>
                                    <th>Sl No</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>College</th>
                                    <th>Session</th>
                                    <th>Stream</th>
                                    <th>Semester Year</th>
                                    <th>Year of Passing</th>
                                    <th className="text-left">Action</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {duplicateData?.map((item, index) => (
                                    <tr key={index}>
                                      <td
                                        className="w200px prewrap-text"
                                        data-th="Sl No"
                                      >
                                        {index + 1}
                                      </td>
                                      <td data-th="Name" className=" w320px">
                                        {item.name}
                                      </td>
                                      <td data-th="Email" className=" w320px">
                                        {item.email}
                                      </td>
                                      <td data-th="Phone" className=" w320px">
                                        {item.phone}
                                      </td>
                                      <td data-th="College" className=" w320px">
                                        {item?.college?.name}
                                      </td>
                                      <td data-th="Session" className=" w320px">
                                        {item.session}
                                      </td>
                                      <td data-th="Stream" className=" w320px">
                                        {item?.stream?.name}
                                      </td>
                                      <td
                                        data-th="Semester Year"
                                        className=" w320px"
                                      >
                                        {item.year}
                                      </td>
                                      <td
                                        data-th="Year of Passing"
                                        className=" w320px"
                                      >
                                        {item.year_of_pass}
                                      </td>
                                      <td
                                        className="actionTd w60px"
                                        data-th="Action"
                                      >
                                        <PopupState
                                          variant="popover"
                                          popupId={`popup-${index}`}
                                        >
                                          {(popupState) => (
                                            <div className="more-dropdown">
                                              <Button
                                                type="button"
                                                className="icon-btn"
                                                {...bindTrigger(popupState)}
                                              >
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
                                                {/* <MenuItem>
                                                  <Box className="text-container">
                                                    Edit
                                                  </Box>
                                                </MenuItem> */}
                                                <MenuItem onClick={() => {
                                                  popUpForConfirmation(
                                                    index,
                                                    item,
                                                    "delete"
                                                  );
                                                }}>
                                                  <Box className="text-container">
                                                    Delete
                                                  </Box>
                                                </MenuItem>
                                                {/* <MenuItem
                                                  onClick={() =>
                                                    console.log(
                                                      "View Details for",
                                                      item.Name
                                                    )
                                                  }
                                                >
                                                  <Box className="text-container">
                                                    View Details
                                                  </Box>
                                                </MenuItem>
                                                <MenuItem>
                                                  <Box className="text-container">
                                                    Transfer Batch
                                                  </Box>
                                                </MenuItem> */}
                                              </Menu>
                                            </div>
                                          )}
                                        </PopupState>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                                {/* {excelData && excelData.length > 0 && (
                                  <div className="tablePagination">
                                    <div className="left">
                                      <p>
                                        Results{" "}
                                        {page !== 1 ? page * 10 - 9 : page} -{" "}
                                        {totaCount > page * 10
                                          ? page * 10
                                          : totaCount}{" "}
                                        of {totaCount}
                                      </p>
                                    </div>
                                    <div className="right">
                                      <div className="paginationNavigation">
                                        <nav aria-label="Page navigation example">
                                          <Stack spacing={2}>
                                            <Pagination
                                              count={
                                                parseInt(totaCount % 10) === 0
                                                  ? parseInt(totaCount / 10)
                                                  : parseInt(totaCount / 10 + 1)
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
                                )}{" "} */}
                              </table>
                            </div>
                          </>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="importData-footer">
                <div className="left-action">
                  <button
                    type="button"
                    className="custom-TextBtn-skyblue"
                    // disabled
                    onClick={() => setStep(2)}
                  >
                    Back
                  </button>
                </div>
                <div className="right-action">
                  <div className="submit-btns">
                    <button
                      type="button"
                      className="custom-btn-skyblue"
                      onClick={() => handlePublish()}
                    >
                      Publish
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        {/* end: step 3 */}

        {/* start: step 4 */}
        {step === 4 && <h1>Published Successfully</h1>}
        {/* end: step 4 */}
      </div>
    </>
  );
};

export default ImportReport;
