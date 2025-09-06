import React, { useEffect, useReducer, useRef, useState } from "react";
import Loader from "../../../utils/Loader";
import { set, ZodError } from "zod";
import { adminFormValidate } from "../../../validation/adminFormValidate";
import { handelError } from "../../../helpers/common";
import { addAdmin, addStaf, GetAllPermission, getRoles } from "../../../actions/authAction";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Select from "react-select";
import { GetTagList, GetUserTypeList } from "../../../actions/mainAction";
import Reducer from "../../../services/Reducer";
const initState = {
  userTypeList: [],
  tagList: [],
  selectedTag: [],
  loading: false,
  validate: false,
};
export default function AddStaf() {
  const imageRef = useRef();
  const { user } = useSelector((state) => state.user);
  const [state, dispatch] = useReducer(Reducer, initState);

  const navigator = useNavigate();
  const [isLoading, setLoading] = useState(false);
  const [roleList, setRoleList] = useState([]);
  const [permissionList, setPermissionList] = useState([]);

  const [formData, setFormData] = useState({
    firstName: "",
    firstNameErr: false,
    firstNameErrMsg: "",
    lastName: "",
    lastNameErr: false,
    lastNameErrMsg: "",
    // companyName: "",
    // companyNameErr: false,
    // companyNameErrMsg: "",
    password: "",
    passwordErr: false,
    passwordErrMsg: "",
    email: "",
    emailErr: false,
    emailErrMsg: "",
    phoneNo: "",
    phoneNoErr: false,
    phoneNoErrMsg: "",
    role: "",
    roleErr: false,
    roleErrMsg: "",
  });
  const [image, setImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [rollType, setRollType] = useState("");
  const [permissionArr, setPermissionArr] = useState([])
  const [roleSelections, setRoleSelections] = useState({});
  const [userType, setUserType] = useState("");
  const handelChange = (_event) => {
    setFormData((_prevState) => ({
      ..._prevState,
      [_event.target.name]: _event.target.value,
      [`${_event.target.name}Err`]: false,
      [`${_event.target.name}ErrMsg`]: "",
    }));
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
  const handleSubmit = async (_e) => {
    _e.preventDefault();
    try {
      console.log("formData", formData);
      adminFormValidate.parse(formData);
    } catch (error) {
      if (error instanceof ZodError) {
        handelError(error, setFormData);
      }
      return;
    }
    if (rollType === "") {
      toast.error("Please Select Role Type");
      return;

    }
    if (rollType === "admin-staff" && permissionArr.length === 0) {
      toast.error("Please Select Module and Role");
      return;

    }
    setLoading(true);
    const newArr = permissionArr?.map((module_id) => ({
      module_id,
      role_ids: Number(roleSelections[module_id]), // ensure it's a number
    }));
    let newData = new FormData();
    newData.append("first_name", formData.firstName);
    newData.append("last_name", formData.lastName);
    newData.append("company_name", user?.company_name);
    newData.append("email", formData.email);
    newData.append("password", formData.password);
    newData.append("mobile", formData.phoneNo);
    // newData.append("role", formData.role);
    newData.append("role_type", rollType);
    newData.append("tags", state.selectedTag);
    newData.append("user_type", userType);

    newData.append("permissions", JSON.stringify(newArr));

    if (image) {
      newData.append("image", image);
    }
    let responce = await addStaf(newData);
    console.log("response", responce?.data);
    if (responce?.data?.status === 200) {
      toast.success("Staf added Successfully");
      setFormData({
        firstName: "",
        firstNameErr: false,
        firstNameErrMsg: "",
        lastName: "",
        lastNameErr: false,
        lastNameErrMsg: "",
        companyName: "",
        companyNameErr: false,
        companyNameErrMsg: "",
        password: "",
        passwordErr: false,
        passwordErrMsg: "",
        email: "",
        emailErr: false,
        emailErrMsg: "",
        phoneNo: "",
        phoneNoErr: false,
        phoneNoErrMsg: "",
        role: "",
        roleErr: false,
        roleErrMsg: "",
      });
      imageRef.current.target = null;
      setLoading(false);
      navigator("/user/all-staf");
    } else if (responce?.data?.status === 422) {
      toast.error(responce?.data?.message);
      setLoading(false);
    } else if (responce?.data?.status === 400) {
      toast.error("Something Wrong");
      setLoading(false);
    }
  };

  const getRoleList = async () => {
    const response = await getRoles();
    if (response && response.data) {
      if (response.status === 200) {
        setRoleList(response?.data);
      } else {
        setRoleList([]);
      }
    } else {
      console.log("error");
    }
  };
  useEffect(() => {
    getUserTypeList();
    getTagList()
  }, [])
  const getUserTypeList = async () => {
    const response = await GetUserTypeList(1000, 1, "");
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
  const getPermissionList = async () => {
    const response = await GetAllPermission();
    if (response && response.data) {
      if (response.status === 200) {
        setPermissionList(response?.data);
      } else {
        setPermissionList([]);
      }
    } else {
      console.log("error");
    }
  };
  useEffect(() => {
    getRoleList()
    getPermissionList()
  }, [])
  return (
    <div className="dashboard-main">
      <div class="title">
        <div class="left">
          <h3>Add Team Members</h3>
        </div>
      </div>
      <div className="addSemesterPage">
        <div className="addSemesterInner">
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6">
                <div className="formGroup">
                  <label>First Name</label>
                  <div className="inputgroup ">
                    <input
                      type="text"
                      className={
                        formData.firstNameErr
                          ? "form-control red-border"
                          : "form-control"
                      }
                      id="firstName"
                      value={formData.firstName}
                      onChange={handelChange}
                      name="firstName"
                      placeholder=""
                    />
                    {/* <img src="/images/user.svg" class="rightSide" /> */}
                  </div>
                  <p className="error-msg">{formData.firstNameErrMsg}</p>
                </div>
              </div>
              <div className="col-md-6">
                <div className="formGroup">
                  <label>Last Name</label>
                  <div className="inputgroup ">
                    {/* inputgroupRight */}
                    <input
                      type="text"
                      className={
                        formData.lastNameErr
                          ? "form-control red-border"
                          : "form-control"
                      }
                      id="lastName"
                      value={formData.lastName}
                      onChange={handelChange}
                      name="lastName"
                      placeholder=""
                    />
                    {/* <img src="/images/user.svg" class="rightSide" /> */}
                  </div>
                  <p className="error-msg">{formData.lastNameErrMsg}</p>
                </div>
              </div>
              <div className="col-md-6">
                <div className="formGroup">
                  <label>Company Name</label>
                  <div className="inputgroup ">
                    {/* inputgroupRight */}
                    <input
                      type="text"
                      className={
                        formData.companyNameErr
                          ? "form-control red-border"
                          : "form-control"
                      }
                      id="companyName"
                      value={user?.company_name}
                      // onChange={handelChange}
                      name="companyName"
                      placeholder=""
                      readOnly
                    />
                    {/* <img src="/images/user.svg" class="rightSide" /> */}
                  </div>
                  <p className="error-msg">{formData.companyNameErrMsg}</p>
                </div>
              </div>
              <div className="col-md-6">
                <div className="formGroup">
                  <label>Password</label>
                  <div className="inputgroup ">
                    {/* inputgroupRight */}
                    <input
                      type="text"
                      className={
                        formData.passwordErr
                          ? "form-control red-border"
                          : "form-control"
                      }
                      id="password"
                      value={formData.password}
                      onChange={handelChange}
                      name="password"
                      placeholder=""
                    />
                    {/* <img src="/images/user.svg" class="rightSide" /> */}
                  </div>
                  <p className="error-msg">{formData.passwordErrMsg}</p>
                </div>
              </div>
              <div className="col-md-6">
                <div className="formGroup">
                  <label>Email Address</label>
                  <div className="inputgroup inputgroupRight">
                    <input
                      type="text"
                      id="email"
                      value={formData.email}
                      onChange={handelChange}
                      name="email"
                      placeholder="tim.jennings@example.com"
                      className={
                        formData.emailErr
                          ? "form-control red-border"
                          : "form-control"
                      }
                    />
                    <img src="/images/email.svg" class="rightSide" alt="" />
                  </div>

                  <p className="error-msg">{formData.emailErrMsg}</p>
                </div>
              </div>

              <div className="col-md-6">
                <div className="formGroup">
                  <label>Phone Number </label>
                  <div className="inputgroup inputgroupRight">
                    <input
                      type="tel"
                      id="phoneNo"
                      value={formData.phoneNo}
                      onChange={handelChange}
                      name="phoneNo"
                      // placeholder="insert phone number"
                      className={
                        formData.phoneNoErr
                          ? "form-control red-border"
                          : "form-control"
                      }
                    />
                    <img
                      src="/images/phone-icon.svg"
                      class="rightSide"
                      alt=""
                    />
                  </div>
                  <p className="error-msg">{formData.phoneNoErrMsg}</p>
                </div>
              </div>
              <div className="col-md-6">
                <div className="row">
                  <div className="col-md-8">
                    <div className="formGroup">
                      <label>Image </label>
                      <div className="inputgroup inputgroupRight">
                        <input
                          type="file"
                          id="image"
                          ref={imageRef}
                          onChange={(e) => {
                            setImage(e.target.files[0]);
                            setPreviewImage(
                              URL.createObjectURL(e.target.files[0])
                            );
                          }}
                          name="image"
                          className={"form-control"}
                        />
                        <img
                          src="/images/phone-icon.svg"
                          class="rightSide"
                          alt=""
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="imgViewDiv">
                      <img
                        src={
                          previewImage ??
                          "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"
                        }
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="formGroup">
                  <label>Role Type</label>
                  <div className="inputgroup inputgroupRight">
                    <select
                      className="form-control"
                      value={rollType}
                      name="role"
                      onChange={(e) => setRollType(e.target.value)}
                    >
                      <option value="" defaultChecked>
                        ----Select Role Type ----
                      </option>

                      <option value='admin'>
                        Admin
                      </option>
                      <option value='admin-staff'>
                        Admin Staff
                      </option>

                    </select>
                  </div>
                  <p className="error-msg">{formData.roleErrMsg}</p>
                </div>
              </div>
              <div className="col-md-6">
                <div className="formGroup">
                  <div className="left-text-label">Tag List</div>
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
              </div>
              <div className="col-md-6">
                <div className="formGroup">
                  <div className="left-text-label">User Type</div>
                  <select className="form-control"
                    value={userType}
                    onChange={(e) => setUserType(e.target.value)}
                  >
                    <option value="" defaultChecked>
                      ----Select User Type ----
                    </option>
                    {
                      state.userTypeList && state.userTypeList.length > 0 && state.userTypeList.map((item, index) => {
                        return (
                          <option key={index} value={item?.id}>{item?.title}</option>
                        )
                      })
                    }
                  </select>
                </div>
              </div>
              {
                rollType === "admin-staff" ? (

                  <div className="col-md-12 col-12">
                    <div className="formGroup">
                      <div className="module-permission-settings">
                        <h2>Module</h2>
                        <div className="permission-settings-row">
                          {user?.permissions?.length > 0 &&
                            user?.permissions.filter((it) => it?.permission == "Yes").map((it, ind) => {
                              return (
                                <div className="permission-settings-col" key={it?.id}>
                                  {/* Checkbox for Module */}
                                  <div className="permission-check-col">
                                    <input
                                      type="checkbox"
                                      className="custom-toggle-s1"
                                      checked={permissionArr.includes(it?.id)}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setPermissionArr((prev) => [...prev, it?.id]);
                                        } else {
                                          setPermissionArr((prev) => prev.filter((item) => item !== it?.id));
                                          setRoleSelections((prev) => {
                                            const updated = { ...prev };
                                            delete updated[it.id];
                                            return updated;
                                          });
                                        }
                                      }}
                                      name="module"
                                    />
                                  </div>
                                  <div className="permission-checked-content">
                                    <div className="formGroup mb-0">
                                      <label className="mb-0">{it?.name}</label>
                                      {/* Show Role Dropdown if this module is checked */}
                                      {permissionArr.includes(it?.id) && (
                                        <div className="inputgroup inputgroupRight">
                                          <select
                                            className="form-control"
                                            value={roleSelections[it.id] || ""}
                                            name="role"
                                            onChange={(e) =>
                                              setRoleSelections((prev) => ({
                                                ...prev,
                                                [it.id]: e.target.value,
                                              }))
                                            }
                                          >
                                            <option value="">----Select Role----</option>
                                            {roleList.filter(it => it?.name !== 'certificate-manager' && it?.name !== 'admin')?.map((role) => (
                                              <option key={role.id} value={role.id}>
                                                {role.name}
                                              </option>
                                            ))}
                                          </select>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              {/* <div className="col-md-6">
                <div className="formGroup">
                  <label>Role </label>
                  <div className="inputgroup inputgroupRight">
                    <select
                      className="form-control"
                      value={formData?.role}
                      name="role"
                      onChange={handelChange}
                    >
                      <option value="" defaultChecked>
                        ----Select Role----
                      </option>

                      {roleList?.map((it, ind) => {
                        return (
                          <option value={it?.id} key={ind}>
                            {it?.name}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <p className="error-msg">{formData.roleErrMsg}</p>
                </div>
              </div> */}
              <div class="col-xs-12">
                <button
                  type="submit"
                  className="themeBtn minWidth-150"
                  disabled={isLoading ? true : false}
                >
                  {isLoading ? (
                    <Loader
                      loaderWidth={"30px"}
                      loaderHeight={"30px"}
                      position={"relative"}
                    />
                  ) : (
                    "SAVE"
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
