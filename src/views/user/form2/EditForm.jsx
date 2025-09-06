import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import {
  getDaysArray,
  getMonthsArray,
  getYearsArray,
  handelError,
} from "../../../helpers/common";
import { ZodError } from "zod";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { admissionFormValidate } from "../../../validation/admitionFormValidate";
import {
  AdmissionFormHandler,
  EditAdmissionFormHandler,
  GetCollegeList,
  GetCourseList,
  GetSemesterList,
  GetSeminarType,
  GetStreamList,
  SeminarFormHandler,
  UpdateSeminarFormHandler,
} from "../../../actions/mainAction";
import Loader from "../../../utils/Loader";
import toast from "react-hot-toast";
import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import { GetStafList } from "../../../actions/authAction";
import { useSelector } from "react-redux";
import Select from "react-select";
import moment from "moment";
import { seminarFormValidate } from "../../../validation/seminarFormValidate";
const statusOption = [
  { label: "Active", value: 1 },
  { label: "Upcomming", value: 2 },
  { label: "Completed", value: 3 },
  { label: "Cancelled", value: 4 },
];

const initialFormData = {
  admissionDate: new Date(),
  name: "",
  nameErr: false,
  nameErrMsg: "",
  dob: "",
  dobErr: false,
  dobErrMsg: "",
  email: "",
  emailErr: false,
  emailErrMsg: "",
  phoneNumber: "",
  phoneNumberErr: false,
  phoneNumberErrMsg: "",
  gender: "",
  genderErr: false,
  genderErrMsg: "",
  presentAddress: "",
  presentAddressErr: false,
  presentAddressErrMsg: "",
  permanentAddress: "",
  permanentAddressErr: false,
  permanentAddressErrMsg: "",
  collage: "",
  collageErr: false,
  collageErrMsg: "",
  stream: "",
  streamErr: false,
  streamErrMsg: "",
  semester: "",
  semesterErr: false,
  semesterErrMsg: "",
  passoutYear: "",
  passoutYearErr: false,
  passoutYearErrMsg: "",
  guardianName: "",
  guardianNameErr: false,
  guardianNameErrMsg: "",
  guardianRelation: "",
  guardianRelationErr: false,
  guardianRelationErrMsg: "",
  guardianMobile: "",
  guardianMobileErr: false,
  guardianMobileErrMsg: "",
  course: "",
  courseErr: false,
  courseErrMsg: "",
  duration: "",
  durationErr: false,
  durationErrMsg: "",
  // durationMonth:"",
  // durationMonthErr: false,
  // durationMonthErrMsg: "",
  // durationDay:"",
  // durationDayErr: false,
  // durationDayErrMsg: "",
  location: "",
  locationErr: false,
  locationErrMsg: "",
  paymentMode: "",
  paymentModeErr: false,
  paymentModeErrMsg: "",
  paymentRefNumber: "",
  paymentRefNumberErr: false,
  paymentRefNumberErrMsg: "",
  fees: "",
  feesErr: false,
  feesErrMsg: "",
  initialPayment: "",
  initialPaymentErr: false,
  initialPaymentErrMsg: "",
  commission: "",
  commissionErr: false,
  commissionErrMsg: "",
  classMode: "",
  classModeErr: false,
  classModeErrMsg: "",
  councillor: "",
  councillorErr: false,
  councillorErrMsg: "",
  department: "",
  departmentErrMsg: "",
  departmentErr: false,
  faculty: "",
  facultyErr: false,
  facultyErrMsg: "",
  status: "",
  statusErr: false,
  statusErrMsg: "",
  date: "",
  dateErr: false,
  dateErrMsg: "",
  time: "",
  timeErrMsg: "",
  timeErr: false,
  type: "",
  typeErrMsg: "",
  typeErr: false,
  subject: "",
  subjectErrMsg: "",
  subjectErr: false,
  passoutYear: "",
  passoutYearErr: false,
  passoutYearErrMsg: "",
};
const EditSeminarForm = () => {
  const navigate = useNavigate();
  const imageRef = useRef();
  const location = useLocation();

  const dataReceived = location.state;
  const { user } = useSelector((state) => state.user);

  const [isLoading, setLoading] = useState(false);
  const [draftisLoading, setDraftLoading] = useState(false);

  const [formData, setFormData] = useState(initialFormData);
  const [collegeList, setCollegeList] = useState([]);
  const [streamList, setStreamList] = useState([]);
  const [semesterList, setSemesterList] = useState([]);
  const [courseList, setCourseList] = useState([]);
  const [open, setOpen] = useState(false);
  const [image, setImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [id, setId] = useState(dataReceived?.id || "");
  const [sameaddress, setSameAddress] = useState(false);
  const [seminarType, setSeminarType] = useState([]);
  const [ActivityData, setActivityData] = useState([
    {
      department: "",
      departmentErrMsg: "",
      departmentErr: false,
      semester: "",
      semesterErr: false,
      semesterErrMsg: "",
      passoutYear: "",
      passoutYearErr: false,
      passoutYearErrMsg: "",
    },
  ]);
  const [faculty, setFaculty] = useState([])
  const [pointofContacts, setPointOfContacts] = useState([])
  console.log("dataReceived", dataReceived);

  useEffect(() => {
    getStaffList();
    getSeminarType();
  }, []);

  useEffect(() => {
    if (dataReceived) {
      setFormData({
        date: dataReceived.date ?? "",
        time: dataReceived.time ?? "",
        type: dataReceived.type.id ? dataReceived.type.id.toString() : "",
        collage: dataReceived.college.id ?? "",
        subject: dataReceived.subject ?? "",
        status: dataReceived.status ?? "",
      });
      setActivityData(
        dataReceived.details?.map((it) => ({
          department: it?.stream_id ?? "",
          departmentErrMsg: "",
          departmentErr: false,
          semester: it?.semester_id ?? "",
          semesterErr: false,
          semesterErrMsg: "",
          passoutYear: it?.year_of_pass ?? "",
          passoutYearErr: false,
          passoutYearErrMsg: "",
        }))
      );
      setFaculty(
        dataReceived.faculty?.map((it) => ({
          id: it.id,
          label: `${it.first_name} ${it.last_name}`,
          value: it.id,
        })) || []
      );
      setPointOfContacts(
        dataReceived.contact_person
          ?.map((it) => ({
            id: it.id,
            label: `${it.first_name} ${it.last_name}`,
            value: it.id,
          })) || []
      );
      setId(dataReceived?.id);
      console.log("dataReceived", dataReceived);
    }
  }, [dataReceived]);
  const getStaffList = async () => {
    const response = await GetStafList({
      limit: 1000,
      page: 1,
      searchTerm: "",
    });
    if (response && response.data) {
      if (response.data.status === 200) {
        setStaffList(response?.data?.data);
      } else {
      }
    } else {
      console.log("error");
    }
  };
  const getSeminarType = async () => {
    const response = await GetSeminarType({
      limit: 1000,
      page: 1,
      searchTerm: "",
    });
    if (response && response.data) {
      if (response.data.status === 200) {
        setSeminarType(response?.data?.seminar_types || []);
      }
    } else {
      console.log("error");
    }
  };
  const getData = (value, name, index) => {

    const updateActivity = [...ActivityData];
    let error = false;
    let errorMsg = "";

    // if (name === "paymentDate" && !value) {
    //   error = true;
    //   errorMsg = "Payment Date is required.";
    // } else if (
    //   name === "paymentAmount" &&
    //   (!value || isNaN(value) || parseFloat(value) <= 0)
    // ) {
    //   error = true;
    //   errorMsg = "Enter a valid amount.";
    // }

    updateActivity[index] = {
      ...updateActivity[index],
      [name]: value,
      [`${name}Err`]: error,
      [`${name}ErrMsg`]: errorMsg,
    };

    setActivityData(updateActivity);
  };
  const remove = (index) => {
    const updatedParcels = ActivityData.filter((_, i) => i !== index);
    setActivityData(updatedParcels);
  };
  const addMore = () => {
    let data = {
      department: "",
      departmentErrMsg: "",
      departmentErr: false,
      semester: "",
      semesterErr: false,
      semesterErrMsg: "",
      passoutYear: "",
      passoutYearErr: false,
      passoutYearErrMsg: "",
    };
    setActivityData([...ActivityData, data]);
  };
  const handleClickOpen = () => {
    try {
      seminarFormValidate.parse(formData);
    } catch (error) {
      if (error instanceof ZodError) {
        handelError(error, setFormData);
      }
      return;
    }
    setOpen(true);
  };

  const handleClose = () => {
    // navigate('/user/alladmission-list')
    setOpen(false);
  };
  const handleDownload = (downloadLink) => {
    const link = document.createElement("a");
    link.href = downloadLink;
    link.download = "downloaded_file.pdf"; // Specify the desired file name
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const formatPhoneNumber = (phoneNumber) => {
    // Remove all non-numeric characters
    const cleanedNumber = phoneNumber.replace(/[^0-9]/g, "");

    if (cleanedNumber.length <= 2) {
      return cleanedNumber; // Allow deleting up to "91"
    }

    // Add the +91 prefix if it's not present
    if (cleanedNumber.startsWith("91") && cleanedNumber.length > 2) {
      return `+91 ${cleanedNumber.slice(2)}`;
    }

    if (cleanedNumber.length <= 10) {
      return `+91 ${cleanedNumber}`;
    }

    return phoneNumber;
  };

  const handelChange = (_event) => {
    if (
      _event.target.name === "phoneNumber" ||
      _event.target.name === "guardianMobile"
    ) {
      setFormData((_prevState) => ({
        ..._prevState,
        [_event.target.name]: formatPhoneNumber(_event.target.value),
        [`${_event.target.name}Err`]: false,
        [`${_event.target.name}ErrMsg`]: "",
      }));
    } else {
      setFormData((_prevState) => ({
        ..._prevState,
        [_event.target.name]: _event.target.value,
        [`${_event.target.name}Err`]: false,
        [`${_event.target.name}ErrMsg`]: "",
      }));
    }
  };
  const handleSubmit = async (_e) => {
    _e.preventDefault();
    try {
      seminarFormValidate.parse(formData);
    } catch (error) {
      if (error instanceof ZodError) {
        handelError(error, setFormData);
      }
      return;
    }
    setLoading(true);
    let newData = {
      id: id,
      time: formData?.time,
      date: formData.date,
      type: formData.type,
      college_id: formData.collage,
      details: ActivityData.map((it) => ({
        stream_id: it?.department,
        semester_id: it?.semester,
        year_of_pass: it?.passoutYear,
      })),
      subject: formData.subject,
      faculties: faculty.map((it) => it.value),
      point_of_contacts: pointofContacts.map((it) => it.value),
      status: formData.status,
    };


    let responce;
    // if (dataReceived?.status == 0) {
    //   responce = await EditAdmissionFormHandler(newData);
    // } else {
    responce = await UpdateSeminarFormHandler(newData);
    // }

    if (responce?.data?.status === 200) {
      toast.success("Form Edited Successfully");
      setLoading(false);
      setFormData(initialFormData);
      handleClose();
      navigate("/user/seminar-list");
      // handleClickOpen();
    } else if (responce?.data?.status === 422) {
      toast.error(responce?.data?.message);
      setLoading(false);
    } else if (responce?.data?.status === 400) {
      toast.error("Something Wrong");
      setLoading(false);
    }
  };
  const handleSaveDraft = async (_e) => {
    _e.preventDefault();
    setDraftLoading(true);
    let newData = {
      time: formData?.time,
      date: formData.date,
      type: formData.type,
      college_id: formData.collage,
      details: ActivityData.map((it) => ({
        stream_id: it?.department,
        semester_id: it?.semester,
        year_of_pass: it?.passoutYear,
      })),
      subject: formData.subject,
      faculties: faculty.map((it) => it.value),
      status: formData.status,
    };

    let responce;
    if (dataReceived?.status == 0) {
      responce = await EditAdmissionFormHandler(newData);
    } else {
      responce = await AdmissionFormHandler(newData);
    }
    console.log("response", responce?.data);
    if (responce?.data?.status === 200) {
      toast.success("Form Saved as Draft");
      setDraftLoading(false);
      navigate("/user/alladmission-list");
    } else if (responce?.data?.status === 422) {
      toast.error(responce?.data?.message);
      setDraftLoading(false);
    } else if (responce?.data?.status === 400) {
      toast.error("Something Wrong");
      setDraftLoading(false);
    }
  };
  const handleCheckboxChange = () => {
    setSameAddress(!sameaddress);
    if (!sameaddress) {
      setFormData((prevFormData) => ({
        ...prevFormData,
        permanentAddress: prevFormData.presentAddress,
        permanentAddressErrMsg: "", // Clear error if necessary
      }));
    } else {
      setFormData((prevFormData) => ({
        ...prevFormData,
        permanentAddress: "",
      }));
    }
  };
  const handleGetCollegeList = async () => {
    const response = await GetCollegeList(1000, 1);
    if (response && response?.data) {
      // setIsError(true)
      if (response?.data?.status === 200) {
        setCollegeList(response?.data?.data);
      } else {
      }
    }
  };
  const handleGetStreamList = async () => {
    const response = await GetStreamList(1000, 1);
    if (response && response?.data) {
      if (response?.data?.status === 200) {
        setStreamList(response?.data?.data);
      } else {
      }
    }
  };
  const handleGetSemesterList = async () => {
    const response = await GetSemesterList(1000, 1);
    if (response && response?.data) {
      if (response?.data?.status === 200) {
        setSemesterList(response?.data?.data);
      } else {
      }
    }
  };
  const handleGetCourseList = async () => {
    const response = await GetCourseList(1000, 1);
    if (response && response?.data) {
      if (response?.data?.status === 200) {
        setCourseList(response?.data?.data);
      } else {
      }
    }
  };
  useEffect(() => {
    handleGetCollegeList();
    handleGetStreamList();
    handleGetSemesterList();
    handleGetCourseList();
  }, []);

  const passOutYear = getYearsArray();
  const monthArray = getMonthsArray();
  const daysArray = getDaysArray();

  function convertTo12HourFormat(time24) {
    if (!time24) return "";
    const [hourStr, minute] = time24.split(":");
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  }

  return (
    <>
      <Helmet>
        <title>Form</title>
      </Helmet>
      <div className="dashboard-main admissionForm-wrapper-sec">
        <div className="admissionForm-sec">
          <div className="custom-container">
            <div className="admissionForm-wrapper">
              <form onSubmit={handleSubmit}>
                <div class="page-header-s1">
                  <div class="left">
                    <h3>Form</h3>
                  </div>
                  {/* <div class="right">
                  <div className="form-group mb-0">
                        <div className='left-label-with-input'>
                          <label>Admission Date</label>
                          <DatePicker
                            className='startDate form-control'
                            peekNextMonth
                            showMonthDropdown
                            showYearDropdown
                            dropdownMode="select"
                            selected={formData.admissionDate}
                            onChange={(date) => {
                              setFormData((_prevState) => ({
                                ..._prevState,
                                admissionDate: date,
                              }));
                            }}
                            selectsStart
                          />
                        </div>
                        <p className="error-msg">
                        </p>
                      </div>
                  </div> */}
                </div>
                <div className="row">
                  <div className="col-12 col-md-12">
                    <div className="form-group-sec">
                      {/* <h3>Guardian Details</h3>
                      <Divider
                        sx={{ marginBottom: 3, backgroundColor: "#ced4da" }}
                      /> */}
                      <div className="row">
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Date</label>
                            <input
                              type="date"
                              className="form-control"
                              name="date"
                              value={formData.date}
                              onChange={(e) => {
                                setFormData((prevState) => ({
                                  ...prevState,
                                  date: e.target.value,
                                  dateErr: false,
                                  dateErrMsg: "",
                                }));
                              }}
                            />
                            <p className="error-msg">{formData?.dateErrMsg}</p>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Time</label>
                            <input
                              type="time"
                              className="form-control"
                              name="time"
                              value={formData.time}
                              onChange={(e) => {
                                const value = e.target.value;
                                const formattedTime =
                                  convertTo12HourFormat(value);

                                setFormData((prevState) => ({
                                  ...prevState,
                                  time: e.target.value,
                                  timeErr: false,
                                  timeErrMsg: "",
                                }));
                              }}
                            />
                            <p className="error-msg">{formData?.timeErrMsg}</p>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Type</label>


                            <select
                              class="form-control"
                              aria-label="Default select example"
                              name="passoutYear"
                              value={formData?.type}
                              onChange={(e) => {
                                setFormData((_prevState) => ({
                                  ..._prevState,
                                  type: e.target.value || "",
                                  typeErr: false,
                                  typeErrMsg: "",
                                }));
                              }}
                            >
                              <option selected value={""}>
                                ---Selected Type---
                              </option>
                              {seminarType?.map((it, ind) => {
                                return (
                                  <option value={it?.id} key={ind}>
                                    {it?.name}
                                  </option>
                                );
                              })}

                            </select>
                            <p className="error-msg">{formData?.typeErrMsg}</p>
                          </div>
                        </div>

                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Select College</label>
                            <Select
                              // defaultValue={formData?.collage}
                              // isMulti
                              value={
                                collegeList
                                  ?.map((it) => ({
                                    label: it?.name,
                                    value: it?.id,
                                  }))
                                  .find(
                                    (opt) => opt.value === formData.collage
                                  ) || null
                              }
                              name="collage"
                              options={
                                collegeList?.map((it) => ({
                                  label: it?.name,
                                  value: it?.id,
                                })) || []
                              }
                              className="basic-multi-select"
                              classNamePrefix="select"
                              onChange={(item) => {
                                setFormData((_prevState) => ({
                                  ..._prevState,
                                  collage: item?.value || "",
                                  collageErr: false,
                                  collageErrMsg: "",
                                }));
                              }}
                            />
                            <p className="error-msg">
                              {formData?.collageErrMsg}
                            </p>
                          </div>
                        </div>


                        <div className="col-12 col-md-12">
                          <div className="form-group-sec2">

                            {ActivityData.length > 0 &&
                              ActivityData.map((it, ind) => {
                                return (
                                  <div className="input-group-lists-with-add">
                                    <div className="input-list-groups">
                                      <div className="row">
                                        <div className="col-12 col-md-4">
                                          <div className="form-group">
                                            <label>Select Department</label>
                                            <Select
                                              // defaultValue={formData?.department}
                                              // isMulti
                                              value={
                                                streamList
                                                  ?.map((it) => ({
                                                    label: it?.name,
                                                    value: it?.id,
                                                  }))
                                                  .find((opt) => opt.value === it.department) || null
                                              }
                                              name="department"
                                              options={
                                                streamList?.map((it) => ({
                                                  label: it?.name,
                                                  value: it?.id,
                                                })) || []
                                              }
                                              className="basic-multi-select"
                                              classNamePrefix="select"
                                              onChange={(item) => {
                                                // setFormData((_prevState) => ({
                                                //   ..._prevState,
                                                //   department: item?.value || "",
                                                //   departmentErr: false,
                                                //   departmentErrMsg: "",
                                                // }));
                                                getData(item?.value || "", 'department', ind)
                                              }}
                                            />
                                            <p className="error-msg">
                                              {it?.departmentErrMsg}
                                            </p>
                                          </div>
                                        </div>
                                        <div className="col-12 col-md-4">
                                          <div className="form-group">
                                            <label>Select Semester</label>

                                            <Select
                                              // defaultValue={formData?.semester}
                                              // isMulti
                                              value={
                                                semesterList
                                                  ?.map((it) => ({
                                                    label: it?.name,
                                                    value: it?.id,
                                                  }))
                                                  .find((opt) => opt.value === it.semester) || null
                                              }
                                              name="semester"
                                              options={
                                                semesterList?.map((it) => ({
                                                  label: it?.name,
                                                  value: it?.id,
                                                })) || []
                                              }
                                              className="basic-multi-select"
                                              classNamePrefix="select"
                                              onChange={(item) => {
                                                // setFormData((_prevState) => ({
                                                //   ..._prevState,
                                                //   semester: item?.value || "",
                                                //   semesterErr: false,
                                                //   semesterErrMsg: "",
                                                // }));
                                                getData(item?.value || "", 'semester', ind)
                                              }}
                                            />
                                            <p className="error-msg">
                                              {it?.semesterErrMsg}
                                            </p>
                                          </div>
                                        </div>
                                        <div className="col-12 col-md-4">
                                          <div className="form-group">
                                            <label>Year of passout</label>
                                            <select
                                              class="form-control"
                                              aria-label="Default select example"
                                              name="passoutYear"
                                              value={it?.passoutYear}
                                              onChange={(e) => {
                                                // setFormData((_prevState) => ({
                                                //   ..._prevState,
                                                //   passoutYear: e.target.value || "",
                                                //   passoutYearErr: false,
                                                //   passoutYearErrMsg: "",
                                                // }));
                                                getData(e.target.value, e.target.name, ind)
                                              }}
                                            >
                                              <option selected value={""}>
                                                ---Selected Year of passout---
                                              </option>
                                              {passOutYear?.map((it, ind) => {
                                                return (
                                                  <option value={it} key={ind}>
                                                    {it}
                                                  </option>
                                                );
                                              })}
                                            </select>
                                            <p className="error-msg">
                                              {it?.passoutYearErrMsg}
                                            </p>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="add-action">
                                      {ind == 0 &&
                                        <button class="themeBtn add-btn" type="button" onClick={addMore}> Add New
                                        </button>}
                                      {(ActivityData.length > 1 && ind != 0) &&
                                        <button
                                          className="btn-danger btn add-btn"
                                          onClick={() => remove(ind)}
                                          type="button"
                                        >
                                          Remove
                                        </button>

                                      }
                                    </div>
                                  </div>
                                )
                              })
                            }
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Subject</label>
                            <input
                              type="text"
                              className="form-control"
                              name="subject"
                              value={formData.subject}
                              onChange={(e) => {
                                setFormData((prev) => ({
                                  ...prev,
                                  subject: e.target.value,
                                  subjectErr: false,
                                  subjectErrMsg: "",
                                }));
                              }}
                            />
                            <p className="error-msg">
                              {formData?.subjectErrMsg}
                            </p>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Choose Faculty</label>

                            <Select
                              // defaultValue={formData?.faculty}
                              isMulti
                              value={
                                // staffList
                                //   ?.map((it) => ({
                                //     label: `${it?.first_name}  ${it?.last_name}`,
                                //     value: it?.id,
                                //   }))
                                //   .find((opt) => opt.value === formData.faculty) || null
                                faculty
                              }
                              name="faculty"
                              options={
                                staffList?.map((it) => ({
                                  label: `${it?.first_name}  ${it?.last_name}`,
                                  value: it?.id,
                                })) || []
                              }
                              className="basic-multi-select"
                              classNamePrefix="select"
                              onChange={(item) => {
                                // setFormData((_prevState) => ({
                                //   ..._prevState,
                                //   faculty: item?.value || "",
                                //   facultyErr: false,
                                //   facultyErrMsg: "",
                                // }));
                                setFaculty(item)
                              }}
                            />
                            <p className="error-msg">
                              {formData?.facultyErrMsg}
                            </p>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Point of Contacts</label>

                            <Select
                              // defaultValue={formData?.faculty}
                              isMulti
                              value={
                                // staffList
                                //   ?.map((it) => ({
                                //     label: `${it?.first_name}  ${it?.last_name}`,
                                //     value: it?.id,
                                //   }))
                                //   .find((opt) => opt.value === formData.faculty) || null
                                pointofContacts
                              }
                              name="pointofContacts"
                              options={
                                staffList?.map((it) => ({
                                  label: `${it?.first_name}  ${it?.last_name}`,
                                  value: it?.id,
                                })) || []
                              }
                              className="basic-multi-select"
                              classNamePrefix="select"
                              onChange={(item) => {
                                // setFormData((_prevState) => ({
                                //   ..._prevState,
                                //   faculty: item?.value || "",
                                //   facultyErr: false,
                                //   facultyErrMsg: "",
                                // }));
                                setPointOfContacts(item)
                              }}
                            />
                            <p className="error-msg">
                              {formData?.pointofContactsErrMsg}
                            </p>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Status</label>

                            <Select
                              // defaultValue={formData?.status}
                              // isMulti
                              value={
                                statusOption.find(
                                  (opt) =>
                                    opt.value === Number(formData?.status)
                                ) || null
                              }
                              name="status"
                              options={statusOption}
                              className="basic-multi-select"
                              classNamePrefix="select"
                              onChange={(item) => {
                                setFormData((_prevState) => ({
                                  ..._prevState,
                                  status: `${item?.value}`,
                                  statusErr: false,
                                  statusErrMsg: "",
                                }));
                              }}
                            />
                            <p className="error-msg">
                              {formData?.statusErrMsg}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-12 col-md-12 mt-4">
                    <div class="d-flex justify-content-center gap-10">
                      {/* <button
                        type="button"
                        className="themeBtnOutline"
                        onClick={handleSaveDraft}
                        disabled={draftisLoading ? true : false}
                      >
                        {draftisLoading ? (
                          <Loader
                            loaderWidth={"30px"}
                            loaderHeight={"30px"}
                            position={"relative"}
                          />
                        ) : (
                          "SAVE AS DRAFT"
                        )}
                      </button> */}
                      <button
                        type="submit"
                        className="themeBtn"
                        disabled={isLoading ? true : false}
                      // onClick={handleClickOpen}
                      >
                        {isLoading ? (
                          <Loader
                            loaderWidth={"30px"}
                            loaderHeight={"30px"}
                            position={"relative"}
                          />
                        ) : (
                          "SUBMIT YOUR FORM"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditSeminarForm;
