import React, { useEffect, useReducer, useRef, useState } from "react";
import Loader from "../../../utils/Loader";
import { set, ZodError } from "zod";
import { adminFormValidate } from "../../../validation/adminFormValidate";
import { handelError } from "../../../helpers/common";
import { addAdmin, addStaf, GetAllPermission, getRoles } from "../../../actions/authAction";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

export default function ShowTransaction() {
  const imageRef = useRef();
  const { user } = useSelector((state) => state.user);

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

  const handelChange = (_event) => {
    setFormData((_prevState) => ({
      ..._prevState,
      [_event.target.name]: _event.target.value,
      [`${_event.target.name}Err`]: false,
      [`${_event.target.name}ErrMsg`]: "",
    }));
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
    <div className="listingPages allAccountsPage">
      <div className="payment-user-info-card">
        <div className="top-info">
          <figure>
            <figcaption>
              <div className="h3-with-upload-btn">
                <h3>Laptop</h3>
              </div>
              <ul className="label-with-value-lists">
                <li className="w-100">
                  <label>
                    Apple MacBook Air Laptop: Apple M1 chip, 13.3-inch/33.74 cm Retina
                    Display, 8GB RAM, 256GB SSD Storage, Backlit Keyboard, FaceTime HD
                    Camera, Touch ID. Works with iPhone/iPad; Space Grey
                  </label>
                </li>
              </ul>
            </figcaption>
          </figure>
        </div>
      </div>

      <div className="listingMain">
        <div className="customTable allaccountsTable table-responsive scrollbox">
          <table className="table">
            <thead>
              <tr>
                <th>Transaction Id</th>
                <th>Transaction Type</th>
                <th>Transaction Date</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-th="Transaction Id">
                  #z986utt
                </td>
                <td data-th="Transaction Type">
                  <div className="tag-type-s3">
                      <div className="tag-box">Buy</div>
                  </div>
                </td>
                <td data-th="Transaction Date">
                  07/06/2025
                </td>
                <td data-th="Quantity">72</td>
              </tr>
              <tr>
                <td data-th="Transaction Id">
                  #z986utt
                </td>
                <td data-th="Transaction Type">
                  <div className="tag-type-s3">
                      <div className="tag-box">Buy</div>
                  </div>
                </td>
                <td data-th="Transaction Date">
                  07/06/2025
                </td>
                <td data-th="Quantity">100</td>
              </tr>
              <tr>
                <td data-th="Transaction Id">
                  #z986utt
                </td>
                <td data-th="Transaction Type">
                  <div className="tag-type-s3">
                      <div className="tag-box">Buy</div>
                  </div>
                </td>
                <td data-th="Transaction Date">
                  07/06/2025
                </td>
                <td data-th="Quantity">100</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
