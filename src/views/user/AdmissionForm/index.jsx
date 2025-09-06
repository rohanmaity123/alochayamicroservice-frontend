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
  GetStreamList,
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
};
const AdmissionForm = () => {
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
  console.log("user", user);

  useEffect(() => {
    getStaffList();
  }, []);

  useEffect(() => {
    if (dataReceived) {
      setFormData({
        admissionDate: dataReceived?.admission_date ? new Date(dataReceived?.admission_date) : new Date(),
        name: dataReceived?.name ?? "",
        dob: dataReceived?.dob ?? "",
        email: dataReceived?.email ?? "",
        phoneNumber: dataReceived?.phone ?? "",
        gender: dataReceived?.gender ?? "",
        presentAddress: dataReceived?.present_address ?? "",
        permanentAddress: dataReceived?.permanent_address ?? "",
        collage: dataReceived?.college_id ?? "",
        stream: dataReceived?.stream_id ?? "",
        semester: dataReceived?.semester_id ?? "",
        passoutYear: dataReceived?.passout_year ?? "",
        guardianName: dataReceived?.guardian_name ?? "",
        guardianRelation: dataReceived?.guardian_relation ?? "",
        guardianMobile: dataReceived?.guardian_phone ?? "",
        course: dataReceived?.course_id ?? "",
        duration: dataReceived?.duration ?? "",
        location: dataReceived?.location ?? "",
        fees: dataReceived?.total_fees ?? "",
        initialPayment: dataReceived?.total_paid ?? "",
        commission: dataReceived?.commission ?? "",
        classMode: dataReceived?.class_mode ?? "",
        councillor: dataReceived?.created_for_details?.id.toString() ?? "",
        paymentMode: dataReceived?.payment_type ?? "",
      });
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

  const handleClickOpen = () => {
    try {
      admissionFormValidate.parse(formData);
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
      admissionFormValidate.parse(formData);
    } catch (error) {
      if (error instanceof ZodError) {
        handelError(error, setFormData);
      }
      return;
    }
    setLoading(true);
    let newData = new FormData();
    newData.append("admission_date", formData.admissionDate.toISOString());
    newData.append("name", formData.name);
    newData.append("gender", formData.gender);
    newData.append("dob", formData.dob);
    newData.append("email", formData.email);
    newData.append("phone", formData.phoneNumber);
    newData.append("present_address", formData.presentAddress);
    newData.append("permanent_address", formData.permanentAddress);
    newData.append("college_id", formData.collage);
    newData.append("stream_id", formData.stream);
    newData.append("semester_id", formData.semester);
    newData.append("passout_year", formData.passoutYear);
    newData.append("guardian_name", formData.guardianName);
    newData.append("guardian_relation", formData.guardianRelation);
    newData.append("guardian_phone", formData.guardianMobile);
    newData.append("course_id", formData.course);
    newData.append("duration", formData.duration);
    // newData.append('location', formData.location);
    newData.append("class_mode", formData.classMode);
    newData.append("payment_type", formData.paymentMode);
    newData.append("ref_id", formData.paymentRefNumber ?? null);
    if (dataReceived?.status == 0) {
      newData.append("admission_id", id);
    }
    if (image != null) {
      newData.append("payment_slip", image);
    }
    newData.append("initial_payment", formData.initialPayment);
    // newData.append('commission', formData.commission)
    newData.append("total_fees", formData.fees);
    newData.append("status", 1);
    newData.append(
      "created_for",
      user?.role == "admin" || 
      user?.roles?.Admission == "admin" ||
        user?.roles?.Admission == "admin-staff" ||
        user?.roles?.Admission == "data-operator"
        ? formData?.councillor
        : user?.id
    );
    let responce;
    if (dataReceived?.status == 0) {
      responce = await EditAdmissionFormHandler(newData);
    } else {
      responce = await AdmissionFormHandler(newData);
    }
    console.log("response", responce?.data);
    if (responce?.data?.status === 200) {
      toast.success("Form Submited Successfully");
      setLoading(false);
      setFormData(initialFormData);
      handleClose();
      navigate("/user/preview-admission", {
        state: id != "" ? id : responce?.data?.admission_id,
      });
      handleClickOpen();
    } else if (responce?.data?.status === 422) {
      toast.error(responce?.data?.message);
      setLoading(false);
    } else if (responce?.data?.status === 400) {
      toast.error("Something Wrong");
      setLoading(false);
    }
  };
  const handleSaveDraft = async (_e) => {
    console.log(
      "dataReceived?.status",
      dataReceived?.status,
      user?.role == "admin" || user?.roles?.Admission,
      formData
    );
    _e.preventDefault();
    setDraftLoading(true);
    let newData = new FormData();
    newData.append("admission_date", formData.admissionDate.toISOString());
    newData.append("name", formData.name);
    newData.append("gender", formData.gender);
    newData.append("dob", formData.dob);
    newData.append("email", formData.email);
    newData.append("phone", formData.phoneNumber);
    newData.append("present_address", formData.presentAddress);
    newData.append("permanent_address", formData.permanentAddress);
    newData.append("college_id", formData.collage);
    newData.append("stream_id", formData.stream);
    newData.append("semester_id", formData.semester);
    newData.append("passout_year", formData.passoutYear);
    newData.append("guardian_name", formData.guardianName);
    newData.append("guardian_relation", formData.guardianRelation);
    newData.append("guardian_phone", formData.guardianMobile);
    newData.append("course_id", formData.course);
    newData.append("duration", formData.duration);
    newData.append("location", formData.location);
    newData.append("class_mode", formData.classMode);
    newData.append("payment_type", formData?.paymentMode);
    newData.append("initial_payment", formData.initialPayment);
    newData.append("commission", formData.commission);
    newData.append("total_fees", formData.fees);
    newData.append("status", 0);
    newData.append(
      "created_for",
      user?.role == "admin" || 
      user?.roles?.Admission == "admin" ||
        user?.roles?.Admission == "admin-staff" ||
        user?.roles?.Admission == "data-operator"
        ? formData?.councillor ?? ""
        : user?.id
    );
    if (dataReceived?.status == 0) {
      newData.append("admission_id", id);
    }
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

  return (
    <>
      <Helmet>
        <title>Admission Form</title>
      </Helmet>
      <div className="dashboard-main admissionForm-wrapper-sec">

        <div className="admissionForm-sec">
          <div className="custom-container">
            <div className="admissionForm-wrapper">
              <form onSubmit={handleSubmit}>
                <div class="page-header-s1">
                  <div class="left">
                    <h3>Admission Form</h3>
                  </div>
                  <div class="right">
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
                                // [`${_event.target.name}Err`]: false,
                                // [`${_event.target.name}ErrMsg`]: "",
                              }));
                            }}
                            selectsStart
                          // startDate={state.dueDate}
                          // endDate={state.dueDateEnds}
                          // maxDate={state.dueDateEnds}
                          />
                        </div>
                        <p className="error-msg">
                          {/* {formData?.nameErrMsg} */}
                        </p>
                      </div>
                  </div>
                </div>
                <div className="row">
                  <div className="col-12 col-md-12">
                    
                    <div className="form-group-sec">
                      <h3>Personal Details</h3>
                      <Divider
                        sx={{ marginBottom: 3, backgroundColor: "#ced4da" }}
                      />
                      <div className="row">


                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Name</label>
                            <input
                              type="text"
                              className="form-control"
                              name="name"
                              value={formData.name}
                              onChange={handelChange}
                            ></input>
                            <p className="error-msg">
                              {formData?.nameErrMsg}
                            </p>
                          </div>
                        </div>

                        <div className="col-12 col-md-6">
                          <div className="row">
                            <div className="col-12 col-md-6">
                              <div className="form-group">
                                <label>Date Of Birth</label>
                                <input
                                  type="date"
                                  value={formData.dob}
                                  className="form-control"
                                  name="dob"
                                  onChange={handelChange}
                                  max={new Date().toISOString().split("T")[0]}
                                ></input>
                                {/* <p className="error-msg">{formData?.dobErrMsg}</p> */}
                              </div>
                            </div>
                            <div className="col-12 col-md-6">
                              <div className="form-group">
                                <label>Gender</label>
                                <select
                                  className="form-control"
                                  value={formData.gender}
                                  name="gender"
                                  onChange={handelChange}
                                >
                                  <option value={""}>
                                    --- Select Gender ---
                                  </option>
                                  <option value="male">Male</option>
                                  <option value="female">Female</option>
                                </select>
                                {/* <ul className='checklists'>
                                                                <li>
                                                                    <input type='radio' value={'male'} className='custom-radio-s1' name='gender' id='g1' onClick={handelChange}></input>
                                                                    <label htmlFor="g1">Male</label>
                                                                </li>
                                                                <li>
                                                                    <input type='radio' value={'female'} className='custom-radio-s1' name='gender' id='g2' onClick={handelChange}></input>
                                                                    <label htmlFor="g2">Female</label>
                                                                </li>
                                                            </ul> */}
                                <p className="error-msg">
                                  {formData?.genderErrMsg}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Email</label>
                            <input
                              type="email"
                              className="form-control"
                              value={formData.email}
                              name="email"
                              onChange={handelChange}
                            ></input>
                            <p className="error-msg">
                              {formData?.emailErrMsg}
                            </p>
                          </div>
                        </div>

                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Phone Number</label>
                            <input
                              type="tel"
                              className="form-control"
                              name="phoneNumber"
                              value={formData?.phoneNumber}
                              onChange={handelChange}
                            ></input>
                            <p className="error-msg">
                              {formData?.phoneNumberErrMsg}
                            </p>
                          </div>
                        </div>

                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Present Address</label>
                            <input
                              type="text"
                              className="form-control"
                              value={formData.presentAddress}
                              name="presentAddress"
                              onChange={handelChange}
                            ></input>
                            <p className="error-msg">
                              {formData?.presentAddressErrMsg}
                            </p>
                          </div>
                        </div>

                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Permanent Address</label>{" "}
                            <input
                              type="checkbox"
                              onChange={(val) => console.log(val)}
                              id="Same"
                              name="Same"
                              checked={sameaddress}
                              onClick={() => handleCheckboxChange()}
                            />
                            <label for="vehicle1">
                              {" "}
                              Same as present address
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              value={formData.permanentAddress}
                              name="permanentAddress"
                              onChange={handelChange}
                            ></input>
                            <p className="error-msg">
                              {formData?.permanentAddressErrMsg}
                            </p>
                          </div>
                        </div>

                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>College</label>
                            {/* <input type='text' value={formData.collage} className='form-control' name='collage'
                                                                onChange={handelChange}
                                                            ></input> */}
                            {/* <select class="form-control" aria-label="Default select example"
                                                                name='collage'
                                                                value={formData?.collage}
                                                                onChange={handelChange}
                                                            >
                                                                <option selected value={""}>---Selected college---</option>
                                                                {
                                                                    collegeList?.map((it, ind) => {
                                                                        return (
                                                                            <option value={it?.id} key={ind}>{it?.name}</option>
                                                                        )
                                                                    })
                                                                }

                                                            </select> */}
                            <Select
                              defaultValue={formData?.collage}
                              // isMulti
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
                                  collage: `${item?.value}`,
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

                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Stream</label>
                            {/* <select
                                class="form-control"
                                aria-label="Default select example"
                                name="stream"
                                value={formData?.stream}
                                onChange={handelChange}
                              >
                                <option selected value={""}>
                                  ---Selected stream---
                                </option>
                                {streamList?.map((it, ind) => {
                                  return (
                                    <option value={it?.id} key={ind}>
                                      {it?.name}
                                    </option>
                                  );
                                })}
                              </select> */}
                            <Select
                              defaultValue={formData?.stream}
                              // isMulti
                              name="stream"
                              options={
                                streamList?.map((it) => ({
                                  label: it?.name,
                                  value: it?.id,
                                })) || []
                              }
                              className="basic-multi-select"
                              classNamePrefix="select"
                              onChange={(item) => {
                                setFormData((_prevState) => ({
                                  ..._prevState,
                                  stream: `${item?.value}`,
                                  streamErr: false,
                                  streamErrMsg: "",
                                }));
                              }}
                            />
                            <p className="error-msg">
                              {formData?.streamErrMsg}
                            </p>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Semester</label>
                            {/* <select
                                class="form-control"
                                aria-label="Default select example"
                                name="semester"
                                value={formData?.semester}
                                onChange={handelChange}
                              >
                                <option selected value={""}>
                                  ---Selected semester---
                                </option>
                                {semesterList?.map((it, ind) => {
                                  return (
                                    <option value={it?.id} key={ind}>
                                      {it?.name}
                                    </option>
                                  );
                                })}
                              </select> */}
                            <Select
                              defaultValue={formData?.semester}
                              // isMulti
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
                                setFormData((_prevState) => ({
                                  ..._prevState,
                                  semester: `${item?.value}`,
                                  semesterErr: false,
                                  semesterErrMsg: "",
                                }));
                              }}
                            />
                            <p className="error-msg">
                              {formData?.semesterErrMsg}
                            </p>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Passout Year</label>
                            <select
                              class="form-control"
                              aria-label="Default select example"
                              name="passoutYear"
                              value={formData?.passoutYear}
                              onChange={handelChange}
                            >
                              <option selected value={""}>
                                ---Selected passout year---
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
                              {formData?.passoutYearErrMsg}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-md-12">
                    <div className="form-group-sec">
                      <h3>Guardian Details</h3>
                      <Divider
                        sx={{ marginBottom: 3, backgroundColor: "#ced4da" }}
                      />
                      <div className="row">
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Name</label>
                            <input
                              type="text"
                              className="form-control"
                              value={formData?.guardianName}
                              name="guardianName"
                              onChange={handelChange}
                            ></input>
                            <p className="error-msg">
                              {formData?.guardianNameErrMsg}
                            </p>
                          </div>
                        </div>

                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Relation</label>
                            <input
                              type="text"
                              className="form-control"
                              value={formData?.guardianRelation}
                              name="guardianRelation"
                              onChange={handelChange}
                            ></input>
                            <p className="error-msg">
                              {formData?.guardianRelationErrMsg}
                            </p>
                          </div>
                        </div>

                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Guardian's Mobile Number</label>
                            <input
                              type="tel"
                              className="form-control"
                              value={formData?.guardianMobile}
                              name="guardianMobile"
                              onChange={handelChange}
                            ></input>
                            <p className="error-msg">
                              {formData?.guardianMobileErrMsg}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-md-12">
                    <div className="form-group-sec">
                      <h3>Course Details</h3>
                      <Divider
                        sx={{ marginBottom: 3, backgroundColor: "#ced4da" }}
                      />
                      <div className="row">
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Course</label>
                            {/* <select
                                class="form-control"
                                aria-label="Default select example"
                                name="course"
                                value={formData?.course}
                                onChange={handelChange}
                              >
                                <option selected value={""}>
                                  ---Selected course---
                                </option>
                                {courseList?.map((it, ind) => {
                                  return (
                                    <option value={it?.id} key={ind}>
                                      {it?.name}
                                    </option>
                                  );
                                })}
                              </select> */}
                            <Select
                              defaultValue={formData?.course}
                              // isMulti
                              name="course"
                              options={
                                courseList?.map((it) => ({
                                  label: it?.name,
                                  value: it?.id,
                                })) || []
                              }
                              className="basic-multi-select"
                              classNamePrefix="select"
                              onChange={(item) => {
                                console.log(item);
                                setFormData((_prevState) => ({
                                  ..._prevState,
                                  course: `${item?.value}`,
                                  courseErr: false,
                                  courseErrMsg: "",
                                }));
                              }}
                            />
                            <p className="error-msg">
                              {formData?.courseErrMsg}
                            </p>
                          </div>
                        </div>

                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Duration</label>
                            <input
                              type="text"
                              className="form-control"
                              value={formData?.duration}
                              name="duration"
                              onChange={handelChange}
                            ></input>
                            <p className="error-msg">
                              {formData?.durationErrMsg}
                            </p>
                          </div>
                        </div>
                        {/* <div className='col-12 col-md-6'>
                                                        <div className='form-group'>
                                                            <label>Duration Month</label>
                                                            <select class="form-control" aria-label="Default select example"
                                                                name='durationMonth'
                                                                value={formData?.durationMonth}
                                                                onChange={handelChange}
                                                            >
                                                                <option selected value={""}>---Selected duration month---</option>
                                                                {
                                                                    monthArray?.map((it, ind) => {
                                                                        return (
                                                                            <option value={it} key={ind}>{it} Month</option>
                                                                        )
                                                                    })
                                                                }
                                                            </select>
                                                            <p className="error-msg">{formData?.durationMonthErrMsg}</p>
                                                        </div>
                                                    </div>
                                                    <div className='col-12 col-md-6'>
                                                        <div className='form-group'>
                                                            <label>Duration Days</label>
                                                            <select class="form-control" aria-label="Default select example"
                                                                name='durationDay'
                                                                value={formData?.durationDay}
                                                                onChange={handelChange}
                                                            >
                                                                <option selected value={""}>---Selected duration day---</option>
                                                                {
                                                                    daysArray?.map((it, ind) => {
                                                                        return (
                                                                            <option value={it} key={ind}>{it} Day</option>
                                                                        )
                                                                    })
                                                                }
                                                            </select>
                                                            <p className="error-msg">{formData?.durationDayErrMsg}</p>
                                                        </div>
                                                    </div> */}
                        {/* <div className='col-12 col-md-6'>
                                                        <div className='form-group'>
                                                            <label>Location</label>
                                                            <input type='text' className='form-control' value={formData?.location} name='location' onChange={handelChange}></input>
                                                            <p className="error-msg">{formData?.locationErrMsg}</p>

                                                        </div>
                                                    </div> */}
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Payment Mode</label>
                            <select
                              className="form-control"
                              name="paymentMode"
                              value={formData.paymentMode}
                              onChange={handelChange}
                            >
                              <option value={""}>
                                --- Select Payment Mode ---
                              </option>
                              <option value={"online"}>Online</option>
                              <option value={"offline"}>Offline</option>
                            </select>

                            <p className="error-msg">
                              {formData?.paymentModeErrMsg}
                            </p>
                          </div>
                        </div>
                        {/* <div className='col-12 col-md-6'>
                                                        <div className='form-group'>
                                                            <label>Payment Reference number</label>
                                                            <input type='text' className='form-control' value={formData?.paymentRefNumber} name='paymentRefNumber' onChange={handelChange}></input>
                                                            <p className="error-msg">{formData?.paymentRefNumberErrMsg}</p>
                                                        </div>
                                                    </div>
                                                    <div className='col-12 col-md-6'>
                                                        <div className='form-group'>
                                                            <label>Upload File</label>
                                                            <input type='file' id="image"
                                                                ref={imageRef}
                                                                onChange={(e) => {
                                                                    setImage(e.target.files[0]);
                                                                    setPreviewImage(URL.createObjectURL(e.target.files[0]))
                                                                }} className='form-control' name='paymentFile' ></input>

                                                        </div>
                                                        <div className="col-md-4">
                                                            <div className='imgViewDiv'>
                                                                <img src={previewImage ?? "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"} style={{ height: '200px', width: '200px' }} alt="" />
                                                            </div>
                                                        </div>
                                                    </div> */}
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Total Fees</label>
                            <input
                              type="text"
                              className="form-control"
                              value={formData?.fees}
                              name="fees"
                              onChange={handelChange}
                            ></input>
                            <p className="error-msg">
                              {formData?.feesErrMsg}
                            </p>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Initial Payment</label>
                            <input
                              type="text"
                              className="form-control"
                              value={formData?.initialPayment}
                              name="initialPayment"
                              onChange={(e) => {
                                if (formData.fees === "") {
                                  return toast.error("Enter fees");
                                } else {
                                  handelChange(e);
                                }
                              }}
                            ></input>
                            <p className="error-msg">
                              {formData?.initialPaymentErrMsg}
                            </p>
                          </div>
                        </div>
                        {/* <div className='col-12 col-md-6'>
                                                        <div className='form-group'>
                                                            <label>Commission</label>
                                                            <input type='text' className='form-control' value={formData?.commission} name='commission' onChange={handelChange}></input>
                                                            <p className="error-msg">{formData?.commissionErrMsg}</p>
                                                        </div>
                                                    </div> */}
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Final Amount</label>
                            <input
                              type="text"
                              className="form-control"
                              value={
                                Number(formData?.fees) -
                                Number(formData?.initialPayment)
                              }
                              name="finalAmount"
                              readOnly
                            ></input>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="form-group">
                            <label>Preferred Class Mode</label>
                            <select
                              className="form-control"
                              name="classMode"
                              value={formData?.classMode}
                              onChange={handelChange}
                            >
                              <option value={""}>
                                --- Select Class Mode ---
                              </option>
                              <option value={"online"}>Online</option>
                              <option value={"offline"}>Offline</option>
                              <option value={"hybrid"}>Hybrid</option>
                            </select>
                            {/* <ul className='checklists'>
                                                                <li>
                                                                    <input type='radio' className='custom-radio-s1' value={'online'} name='classMode' onChange={handelChange} id='pc1'></input>
                                                                    <label htmlFor="pc1">Online</label>
                                                                </li>
                                                                <li>
                                                                    <input type='radio' className='custom-radio-s1' value={'offline'} name='classMode' onChange={handelChange} id='pc2'></input>
                                                                    <label htmlFor="pc2">Offline</label>
                                                                </li>
                                                                <li>
                                                                    <input type='radio' className='custom-radio-s1' value={'hybrid'} name='classMode' onChange={handelChange} id='pc2'></input>
                                                                    <label htmlFor="pc2">Hybrid</label>
                                                                </li>
                                                            </ul> */}
                            <p className="error-msg">
                              {formData?.classModeErrMsg}
                            </p>
                          </div>
                        </div>
                        {user && (user?.role == "admin" || user?.roles?.Admission == "admin" ||
                          user?.roles?.Admission == "admin-staff" ||
                          user?.roles?.Admission == "data-operator") ? (
                          <div className="col-12 col-md-6">
                            <div className="form-group">
                              <label>councillor</label>
                              <select
                                class="form-control"
                                aria-label="Default select example"
                                name="councillor"
                                value={formData?.councillor}
                                onChange={handelChange}
                              >
                                <option selected value={""}>
                                  ---Selected councillor---
                                </option>
                                {staffList?.map((it, ind) => {
                                  return (
                                    <option value={it?.id} key={ind}>
                                      {it?.first_name} {it?.last_name}
                                    </option>
                                  );
                                })}
                              </select>
                              <p className="error-msg">
                                {formData?.councillorErrMsg}
                              </p>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-md-12 mt-4">
                    <div class="d-flex justify-content-center gap-10">
                      <button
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
                      </button>
                      <button
                        type="button"
                        className="themeBtn"
                        disabled={isLoading ? true : false}
                        onClick={handleClickOpen}
                      >
                        {isLoading ? (
                          <Loader
                            loaderWidth={"30px"}
                            loaderHeight={"30px"}
                            position={"relative"}
                          />
                        ) : (
                          "CONFIRM YOUR ADMISSION"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        <Dialog
          open={open}
          onClose={handleClose}
          aria-labelledby="alert-dialog-titlne"
          aria-describedby="alert-dialog-description"
        >
          <DialogTitle id="alert-dialog-title">Payment</DialogTitle>
          <DialogContent>
            <div className="row">
              <div className="col-xs-12">
                <div className="mb-3">
                  <label>Payment Reference number</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData?.paymentRefNumber}
                    name="paymentRefNumber"
                    onChange={handelChange}
                  ></input>
                  <p className="error-msg">
                    {formData?.paymentRefNumberErrMsg}
                  </p>
                </div>
              </div>
              <div className="col-xs-12">
                <div className="mb-3">
                  <label>Upload File</label>
                  <input
                    type="file"
                    id="image"
                    ref={imageRef}
                    onChange={(e) => {
                      setImage(e.target.files[0]);
                      setPreviewImage(URL.createObjectURL(e.target.files[0]));
                    }}
                    className="form-control"
                    name="paymentFile"
                  ></input>
                </div>
                <div className="col-md-4">
                  <div className="imgViewDiv">
                    <img
                      src={
                        previewImage ??
                        "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"
                      }
                      style={{ height: "200px", width: "200px" }}
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
          <DialogActions>
            <button
              className="themeBtn"
              type="submit"
              onClick={handleSubmit}
              autoFocus
            >
              {isLoading ? (
                <Loader
                  loaderWidth={"30px"}
                  loaderHeight={"30px"}
                  position={"relative"}
                />
              ) : (
                "Submit Payment"
              )}
            </button>
            <button
              className="themeBtn"
              type="submit"
              onClick={handleSubmit}
              autoFocus
            >
              Skip
            </button>
          </DialogActions>
        </Dialog>
      </div>
    </>
  );
};

export default AdmissionForm;
