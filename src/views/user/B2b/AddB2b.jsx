import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import * as YUP from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  CreateB2BInvoice,
  GetCollegeList,
  GetStreamList,
} from "../../../actions/mainAction";
import toast from "react-hot-toast";
import Select from "react-select";
import DatePicker from "react-datepicker";
import moment from "moment";

export default function AddB2b() {
  const navigate = useNavigate();
  const [isLoading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  const [collegeList, setCollegeList] = useState([]);
  const [streamList, setStreamList] = useState([]);
  const [streamId, setStreamId] = useState("");
  const [date, setdate] = useState("");
  const [remarks, setRemarks] = useState("");
  const getListFormat = (listFromApi, labelName) => {
    return listFromApi.map((data) => {
      return { id: data.id, label: data[labelName], value: data.id };
    });
  };

  const handleGetStreamList = useCallback(async () => {
    const response = await GetStreamList(1000, 1);
    if (response && response?.data) {
      if (response?.data?.status === 200) {
        setStreamList(response?.data?.data);
      } else {
      }
    }
  }, []);
  useMemo(() => handleGetStreamList(), [handleGetStreamList]);

  const getCollegesList = useCallback(async () => {
    const response = await GetCollegeList(10000, 1);
    if (response && response.data) {
      if (response.data.status == 200) {
        setCollegeList(getListFormat(response.data.data, "name"));
      }
    } else {
      console.log("error");
    }
  }, []);

  useMemo(() => getCollegesList(), [getCollegesList]);

  const formSchema = YUP.object().shape({
    college_id: YUP.string().required(
      "Choose college for create new b2b details"
    ),
    work_order: YUP.boolean().default(false),
    work_order_details: YUP.array().of(
      YUP.object().shape({
        subject: YUP.string().required("Enter subject name"),
        rate: YUP.string().required("Enter rate"),
        hours: YUP.string().required("Enter total hours"),
      })
    ),
    status: YUP.string().required("Choose status"),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
    watch,
  } = useForm({
    resolver: yupResolver(formSchema),
    mode: "all",
    defaultValues: {
      work_order_details: [
        {
          subject: "",
          rate: "",
          hours: "",
        },
      ],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "work_order_details",
  });

  const [grossDetails, setGrossDetails] = useState({
    totalRate: 0,
    totalHours: 0,
  });
  const [work_order_details, set_work_order_details] = useState({});

  useEffect(() => {
    let totalRate = 0,
      totalHours = 0;
    Object.entries(work_order_details).forEach((element) => {
      if (element[1].hours && element[1].rate) {
        totalHours += Number(element[1].hours);
        totalRate += Number(element[1].rate) * Number(element[1].hours);
      }
    });
    setGrossDetails({ totalRate, totalHours });
  }, [work_order_details]);

  const removeInputRow = (index) => {
    remove(index);
    const work_order = work_order_details;
    delete work_order[index];
    set_work_order_details(work_order);
  };

  const onSubmit = (data) => {
    const formDate = new FormData();
    if (data.work_order && !file) {
      toast.error("Please select file for work order");
      return;
    }

    formDate.append("college_id", data.college_id);
    formDate.append("work_order", data.work_order ? 1 : 0);
    formDate.append("work_order_status", data.status);
    formDate.append("stream_id", streamId);
    formDate.append("date", moment(date).format("YYYY-MM-DD"));
    formDate.append("remarks", remarks);

    formDate.append("file", file);
    data.work_order_details.forEach((element, index) => {
      formDate.append(`work_order_details[${index}][subject]`, element.subject);
      formDate.append(`work_order_details[${index}][rate]`, element.rate);
      formDate.append(`work_order_details[${index}][hours]`, element.hours);
      formDate.append(
        `work_order_details[${index}][total_value]`,
        Number(element.rate) * Number(element.hours)
      );
    });
    setLoading(true);
    CreateB2BInvoice(formDate)
      .then((response) => {
        if (response && response.status == 200) {
          toast.success(response.data.message);
          reset();
          set_work_order_details({});
          navigate("/user/b2bList");
        } else {
          toast.error("Something went wrong");
        }
        setLoading(false);
      })
      .catch((error) => {
        toast.error("Something went wrong");
        setLoading(false);
      });
  };

  return (
    <div className="dashboard-main">
      <div className="title">
        <div className="left">
          <h3>Add B2b</h3>
        </div>
      </div>
      <div className="addSemesterPage b2b-add-page">
        <div className="addSemesterInner">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="row">

              <div className="col-12 col-md-12">
                <div className="row">
                  <div className="col-12 col-sm-5 col-md-4 col-lg-3">
                    {/* <div className="left-label-with-input"> */}
                    <div className="formGroup">
                      <label className="d-block">Date</label>
                      <div className="datePicker-full-width">
                        <DatePicker
                          className="startDate form-control"
                          peekNextMonth
                          showMonthDropdown
                          showYearDropdown
                          dropdownMode="select"
                          selected={date}
                          onChange={(date) => {
                            setdate(date);
                          }}
                          selectsStart
                        // startDate={new Date()}
                        // endDate={state.dueDateEnds}
                        // minDate={new Date()}
                        />
                      </div>
                    </div>
                  </div>
                  {/* </div> */}
                </div>
              </div>
              <div className="col-6 col-md-6">
                <div className="formGroup">
                  <label>Choose College</label>
                  <div className="inputgroup">
                    <select
                      className="form-control"
                      {...register("college_id")}
                    >
                      <option value="">Choose College</option>
                      {collegeList.map((college, index) => (
                        <option key={index} value={college.id}>
                          {college.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-6">
                <div className="form-group">
                  <label>Stream</label>
                  <Select
                    defaultValue={streamId}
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
                      setStreamId(item?.value);
                    }}
                  />
                  {/* <p className="error-msg">{formData?.streamErrMsg}</p> */}
                </div>
              </div>
              <div className="col-xs-12">
                <div className="formGroup">
                  <div className="customTable b2b-table">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Subject</th>
                          <th>Rate</th>
                          <th>Hours</th>
                          <th>Total Value</th>
                          <th className="text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fields.map((element, index) => (
                          <tr key={element.id}>
                            <td>
                              <div className="td-inline-input-value">
                                <input
                                  type="text"
                                  className="form-control"
                                  {...register(
                                    `work_order_details.${index}.subject`,
                                    {
                                      onChange: (event) =>
                                        set_work_order_details((pre) => ({
                                          ...pre,
                                          [index]: {
                                            ...work_order_details[index],
                                            subject: event.target.value,
                                          },
                                        })),
                                    }
                                  )}
                                />
                              </div>
                            </td>
                            <td>
                              <div className="td-inline-input-value">
                                <input
                                  type="text"
                                  className="form-control"
                                  {...register(
                                    `work_order_details.${index}.rate`,
                                    {
                                      onChange: (event) =>
                                        set_work_order_details((pre) => ({
                                          ...pre,
                                          [index]: {
                                            ...work_order_details[index],
                                            rate: event.target.value,
                                          },
                                        })),
                                    }
                                  )}
                                />
                              </div>
                            </td>
                            <td>
                              <div className="td-inline-input-value">
                                <input
                                  type="text"
                                  className="form-control"
                                  {...register(
                                    `work_order_details.${index}.hours`,
                                    {
                                      onChange: (event) =>
                                        set_work_order_details((pre) => ({
                                          ...pre,
                                          [index]: {
                                            ...work_order_details[index],
                                            hours: event.target.value,
                                          },
                                        })),
                                    }
                                  )}
                                />
                              </div>
                            </td>
                            <td>
                              <div className="td-inline-input-value">
                                <input
                                  type="text"
                                  className="form-control"
                                  readOnly={true}
                                  value={
                                    Number(
                                      watch(
                                        `work_order_details.${index}.rate`
                                      ) || 0
                                    ) *
                                    Number(
                                      watch(
                                        `work_order_details.${index}.hours`
                                      ) || 0
                                    )
                                  }
                                  onChange={(event) =>
                                    console.log(event.target.value)
                                  }
                                />
                              </div>
                            </td>
                            <td>
                              <div className="td-action-textSolid-btns">
                                {index === 0 ? (
                                  <button
                                    type="button"
                                    className="themeBtn add-btn"
                                    onClick={() =>
                                      append({
                                        hours: "",
                                        rate: "",
                                        subject: "",
                                        total_value: "",
                                      })
                                    }
                                  >
                                    Add New
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="custom-btn-darkred add-btn"
                                    onClick={() => removeInputRow(index)}
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div className="col-sx-12 col-md-12">
                <div className="formGroup">
                  <div className="checkagree-div">
                    <label>Get Work Order</label>
                    <div className="checkbox-col">
                      <div className="custom-toggle-on-off">
                        <input
                          type="checkbox"
                          className="toggle-controller"
                          title={watch("work_order") ? "No" : "Yes"}
                          {...register("work_order")}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {watch("work_order") ? (
                <div className="col-sx-12 col-md-4">
                  <div className="formGroup">
                    <label htmlFor="">Upload Work Order</label>
                    <input
                      type="file"
                      className="form-control file-upload"
                      onChange={(event) => setFile(event.target.files[0])}
                    />
                  </div>
                </div>
              ) : (
                ""
              )}
              <div className="col-sx-12 col-md-4">
                <div className="formGroup">
                  <label>Hour of execution</label>
                  <div className="inputgroup">
                    <input
                      type="text"
                      className="form-control"
                      readOnly
                      value={grossDetails.totalHours}
                    />
                  </div>
                </div>
              </div>
              <div className="col-sx-12 col-md-4">
                <div className="formGroup">
                  <label>Total Value</label>
                  <div className="inputgroup">
                    <input
                      type="text"
                      className="form-control"
                      readOnly
                      value={grossDetails.totalRate}
                    />
                  </div>
                </div>
              </div>
              <div className="col-sx-12 col-md-4">
                <div className="formGroup">
                  <label>Status</label>
                  <div className="inputgroup" >
                    <select className="form-control" {...register("status")}>
                      <option value="1">Upcoming</option>
                      <option value="2">Ongoing</option>
                      <option value="3">completed</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label>Remarks</label>
                <input
                  type="text"
                  className="form-control"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                />
              </div>
              <div className="col-xs-12">
                <div className="d-flex justify-content-center">
                  <button type="submit" className="themeBtn minWidth-150">
                    Submit
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
