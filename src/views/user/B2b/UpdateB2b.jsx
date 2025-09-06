import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import * as YUP from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { DetailsB2BInvoice, GetCollegeList, GetStreamList, UpdateB2BInvoice, } from "../../../actions/mainAction";
import toast from "react-hot-toast";
import Select from "react-select";
import DatePicker from "react-datepicker";
import moment from "moment";
import Loader from "../../../utils/Loader";

export default function UpdateB2b() {

  const navigate = useNavigate();
  const { state } = useLocation()

  const [isLoading, setLoading] = useState(false);

  const [collegeList, setCollegeList] = useState([]);
  const [streamList, setStreamList] = useState([]);
  const [file, setFile] = useState(null);

  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);

      // Revoke object URL on cleanup
      return () => URL.revokeObjectURL(objectUrl);
    }
  }, [file]);
  const handleGetStreamList = useCallback(async () => {
    const response = await GetStreamList(1000, 1);
    if (response && response?.data) {
      if (response?.data?.status === 200) {
        setStreamList(response?.data?.data);
      } else {
        setStreamList([]);
      }
    }
  }, []);
  useMemo(() => handleGetStreamList(), [handleGetStreamList]);

  const getCollegesList = useCallback(async () => {
    const response = await GetCollegeList(10000, 1);
    if (response && response.data) {
      if (response.data.status === 200) {
        setCollegeList(response.data.data);
      }
    } else {
      console.log("error");
    }
  }, []);

  useMemo(() => getCollegesList(), [getCollegesList]);

  const formSchema = YUP.object().shape({
    college_id: YUP.string().required("Choose college for update b2b details"),
    stream_id: YUP.string().required("Choose college stream for update b2b details"),
    date: YUP.string().required("Choose date for update b2b details"),
    work_order: YUP.boolean().default(false),
    work_order_details: YUP.array().of(
      YUP.object().shape({
        subject: YUP.string().required("Enter subject name"),
        rate: YUP.string().required("Enter rate"),
        hours: YUP.string().required("Enter total hours"),
      })
    ),
    status: YUP.string().required("Choose status"),
    remarks: YUP.string().optional()
  });

  const { register, handleSubmit, formState: { errors }, reset, control, watch, setValue } = useForm({
    resolver: yupResolver(formSchema),
    mode: "all",
    defaultValues: {
      work_order_details: [
        { subject: "", rate: "", hours: "", },
      ],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "work_order_details", });

  const [grossDetails, setGrossDetails] = useState({ totalRate: 0, totalHours: 0, });
  const [work_order_details, set_work_order_details] = useState({});

  useEffect(() => {
    if (state.details && collegeList.length > 0 && streamList.length > 0) {
      DetailsB2BInvoice(state.details).then((details) => {
        if (details.data) {
          setValue('college_id', details.data.college_id)
          setValue('stream_id', Number(details.data.stream_id))
          setValue('date', moment(details.data.date, 'YYYY-MM-DD').format());
          setValue('work_order', details.data.work_order == 0 ? false : true);
          setValue('status', details.data.work_order_status);
          setValue('remarks', details.data.remarks);
          setValue('work_order_details', details.data.details)
          set_work_order_details(details.data.details)
          details.data.file && setPreview(details.data.file)
        }
      })
    }
  }, [setValue, state, collegeList, streamList])

  useEffect(() => {
    let totalRate = 0, totalHours = 0;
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
      return toast.error("Please select file for work order");
    }

    formDate.append("id", state.details);
    formDate.append("college_id", data.college_id);
    formDate.append("work_order", data.work_order ? 1 : 0);
    formDate.append("work_order_status", data.status);
    formDate.append("stream_id", data.stream_id);
    formDate.append("date", moment(data.date).format("YYYY-MM-DD"));
    formDate.append("remarks", data.remarks);

    if (file) formDate.append("file", file);
    data.work_order_details.forEach((element, index) => {
      formDate.append(`work_order_details[${index}][subject]`, element.subject);
      formDate.append(`work_order_details[${index}][rate]`, element.rate);
      formDate.append(`work_order_details[${index}][hours]`, element.hours);
      formDate.append(`work_order_details[${index}][total_value]`, Number(element.rate) * Number(element.hours));
    });

    setLoading(true);
    UpdateB2BInvoice(formDate).then((response) => {
      toast.success(response.data.message);
      reset();
      set_work_order_details({});
      navigate("/user/b2bList");
      setLoading(false);
    }).catch((error) => {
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
              <div className="col-sx-12 col-md-4">
                <div className="formGroup">
                  <label>Choose College</label>
                  <div className="inputgroup">
                    <select className="form-control" {...register("college_id")}>
                      <option value="">Choose College</option>
                      {
                        collegeList.map((college, index) => (
                          <option key={index} value={college.id}>
                            {college.name}
                          </option>
                        ))
                      }
                    </select>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-6">
                <div className="form-group">
                  <label>Stream</label>
                  <Controller control={control} name="stream_id" render={({ field: { onChange, value, ref } }) => (
                    <Select ref={ref} value={value ? streamList.find(s => s.id === value) : null} name="stream" options={streamList} getOptionLabel={(options) => options.name} getOptionValue={(options) => options.id} className="basic-multi-select" classNamePrefix="select" onChange={(item) => onChange(item?.id)} />
                  )} />
                  {errors.stream_id && <p className="error-msg">{errors?.stream_id?.message}</p>}
                </div>
              </div>
              <div className="col-6 col-md-6">
                <div className="left-label-with-input">
                  <label>Date</label>
                  <Controller control={control} name="date" render={({ field: { onChange, onBlur, value, ref } }) => (
                    <DatePicker className="startDate form-control" ref={ref} onBlur={onBlur} peekNextMonth showMonthDropdown showYearDropdown dropdownMode="select" selected={value} selectsStart onChange={onChange} />
                  )} />
                </div>
                {errors.date && <p className="error-msg">{errors?.date?.message}</p>}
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
                        {
                          fields.map((element, index) => (
                            <tr key={element.id}>
                              <td>
                                <div className="td-inline-input-value">
                                  <input type="text" className="form-control"  {...register(`work_order_details.${index}.subject`, {
                                    onChange: (event) => {
                                      set_work_order_details((pre) => ({
                                        ...pre,
                                        [index]: {
                                          ...work_order_details[index],
                                          subject: event.target.value,
                                        },
                                      }))
                                    }
                                  })} />
                                </div>
                              </td>
                              <td>
                                <div className="td-inline-input-value">
                                  <input type="text" className="form-control" {...register(`work_order_details.${index}.rate`, {
                                    onChange: (event) => {
                                      set_work_order_details((pre) => ({
                                        ...pre,
                                        [index]: {
                                          ...work_order_details[index],
                                          rate: event.target.value,
                                        },
                                      }))
                                    }
                                  })} />
                                </div>
                              </td>
                              <td>
                                <div className="td-inline-input-value">
                                  <input type="text" className="form-control" {...register(`work_order_details.${index}.hours`, {
                                    onChange: (event) => {
                                      set_work_order_details((pre) => ({
                                        ...pre,
                                        [index]: {
                                          ...work_order_details[index],
                                          hours: event.target.value,
                                        },
                                      }))
                                    }
                                  })} />
                                </div>
                              </td>
                              <td>
                                <div className="td-inline-input-value">
                                  <input type="text" className="form-control" readOnly={true} value={Number(watch(`work_order_details.${index}.rate`) || 0) * Number(watch(`work_order_details.${index}.hours`) || 0)} />
                                </div>
                              </td>
                              <td>
                                <div className="td-action-textSolid-btns">
                                  {
                                    (index === 0) ? (
                                      <button type="button" className="themeBtn add-btn" onClick={() => append({ hours: "", rate: "", subject: "", total_value: "", })}>
                                        Add New
                                      </button>
                                    ) : (
                                      <button type="button" className="custom-btn-darkred add-btn" onClick={() => removeInputRow(index)}>
                                        Remove
                                      </button>
                                    )
                                  }
                                </div>
                              </td>
                            </tr>
                          ))
                        }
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
                        <input type="checkbox" className="toggle-controller" title={watch("work_order") ? "On" : "Off"} {...register("work_order")} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {
                watch("work_order") ? (
                  <div className="col-sx-12 col-md-4">
                    <div className="formGroup">
                      <label htmlFor="">Upload Work Order</label>
                      <input type="file" className="form-control file-upload" onChange={(event) => setFile(event.target.files[0])} />
                      {preview && (
                        <img src={preview} alt="Preview" style={{ height: '100px', width: '100px', marginTop: '10px' }} />
                      )}

                    </div>
                  </div>
                ) : ""
              }
              <div className="col-sx-12 col-md-4">
                <div className="formGroup">
                  <label>Hour of execution</label>
                  <div className="inputgroup">
                    <input type="text" className="form-control" readOnly value={grossDetails.totalHours} />
                  </div>
                </div>
              </div>
              <div className="col-sx-12 col-md-4">
                <div className="formGroup">
                  <label>Total Value</label>
                  <div className="inputgroup">
                    <input type="text" className="form-control" readOnly value={grossDetails.totalRate} />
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
                <input type="text" className="form-control" {...register("remarks")} />
              </div>
              <div className="col-xs-12">
                <div className="d-flex justify-content-center">
                  <button type="submit" className="themeBtn minWidth-150" disabled={isLoading}>
                    {isLoading ? <Loader loaderWidth={"30px"} loaderHeight={"30px"} position={"relative"} /> : "Update"}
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
