import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import Loader from "../../../utils/Loader";
import { set, ZodError } from "zod";
import { adminFormValidate } from "../../../validation/adminFormValidate";
import { handelError } from "../../../helpers/common";
import { addAdmin, addStaf, GetAllPermission, getRoles, GetStafListNew } from "../../../actions/authAction";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { CreateSystemAlocationData, EditSystemAlocationData, GetAsseteTypeList, GetSystemAlocationData } from "../../../actions/mainAction";
import Select from "react-select";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import * as YUP from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import ReactQuill from "react-quill";

export default function EditSystemAllocation() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const id = queryParams.get("id") || "";
  const [isLoading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  const [stafflist, setStafflist] = useState([]);
  const [asseteList, setAsseteList] = useState([]);
  const [staffId, setStaffId] = useState("");
  const [asseteId, setAsseteId] = useState("");
  const [date, setdate] = useState("");
  const [remarks, setRemarks] = useState("");
  const getListFormat = (listFromApi, labelName) => {
    return listFromApi.map((data) => {
      return { id: data.id, label: data[labelName], value: data.id };
    });
  };

  const getStaffList = useCallback(async () => {
    const response = await GetStafListNew({ searchTerm: "", page: 1, limit: 1000 });
    if (response && response.data) {
      if (response.data.status == 200) {
        setStafflist(response.data.data);
      }
    } else {
      console.log("error");
    }
  }, []);

  useMemo(() => getStaffList(), [getStaffList]);
  const getAsseteType = useCallback(async () => {
    const response = await GetAsseteTypeList(1000, 1, "");
    if (response && response.data) {
      if (response.data.status == 200) {
        setAsseteList(response.data.data);
      }
    } else {
      console.log("error");
    }
  }, []);

  useMemo(() => getAsseteType(), [getAsseteType]);
  const formSchema = YUP.object().shape({
    assets: YUP.array().of(
      YUP.object().shape({
        asset_type_id: YUP.string().required("Selete asset type"),
        quantity: YUP.string().required("Enter quantity"),
      })
    ),
    description: YUP.string().required("description is required"),
    user_id: YUP.string().required("Selete team member"),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
    watch,
    setValue,
  } = useForm({
    resolver: yupResolver(formSchema),
    mode: "all",
    defaultValues: {
      assets: [
        {
          asset_type_id: "",
          quantity: "0",
        },
      ],
      user_id: "",
      description: "",
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "assets",
  });

  const [assete_type_details, set_assete_type_details] = useState({});


  const removeInputRow = (index) => {
    remove(index);
    const work_order = assete_type_details;
    delete work_order[index];
    set_assete_type_details(work_order);
  };

  const onSubmit = (data) => {
    setLoading(true);
    let newData = {
      id: id,
      user_id: data.user_id,
      description: data.description,
      assets: data.assets,
    }
    EditSystemAlocationData(newData)
      .then((response) => {
        if (response && response.status == 200) {
          toast.success(response.data.message);
          reset();
          set_assete_type_details({});
          navigate("/user/system-allocation");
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

  useEffect(() => {
    if (id) {
      GetSystemAlocationData(id).then((details) => {
        console.log('details?.data', details?.data)
        if (details?.data) {
          setValue("user_id", details?.data?.data?.user?.id);
          setValue("description", details?.data?.data?.description);
          setValue('assets', details.data.data.assets)
          set_assete_type_details(details?.data?.data?.assets);
        }
      })
    }
  }, [setValue, id])
  return (
    <div className="dashboard-main">
      <div class="title">
        <div class="left">
          <h3>Add New System Allocation</h3>
        </div>
      </div>
      <div className="addSemesterPage">
        <div className="addSemesterInner">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="row">
              <div className="col-12 col-md-12">
                <div className="row">
                  <div className="col-12 col-md-6">
                    <div className="formGroup">
                      <label>Choose Team member</label>
                      <div className="inputgroup inputgroupRight">
                        <Controller
                          name="user_id"
                          control={control}
                          rules={{ required: "Team member is required" }}
                          render={({ field }) => {
                            const selectedOption = stafflist
                              ?.map((it) => ({
                                label: `${it?.first_name} ${it?.last_name}`,
                                value: it?.id,
                              }))
                              .find((option) => option.value === field.value) || null;

                            return (
                              <Select
                                {...field}
                                options={
                                  stafflist?.map((it) => ({
                                    label: `${it?.first_name} ${it?.last_name}`,
                                    value: it?.id,
                                  })) || []
                                }
                                value={selectedOption}
                                onChange={(selected) => field.onChange(selected?.value || "")}
                                className="basic-single-select"
                                classNamePrefix="select"
                                placeholder="Select team member"
                              />
                            );
                          }}
                        />
                        {errors?.user_id && (
                          <p className="error-msg">{errors?.user_id?.message}</p>
                        )}

                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="customTable b2b-table">
                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: '50%' }}>Choose Asset Type </th>
                      <th style={{ width: '50%' }}>Quantity</th>
                      <th className="text-center">Action </th>
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((element, index) => (
                      <tr key={index}>
                        <td>
                          <div className="td-inline-input-value">
                            <select
                              className="form-control"
                              value={assete_type_details[index]?.asset_type_id}
                              name="asset_type_id"
                              {...register(
                                `assets.${index}.asset_type_id`,
                                {
                                  onChange: (event) =>
                                    set_assete_type_details((pre) => ({
                                      ...pre,
                                      [index]: {
                                        ...assete_type_details[index],
                                        asset_type_id: event.target.value,
                                      },
                                    })),
                                }
                              )}

                            >
                              <option value="" defaultChecked>
                                ----Select Asset Type ----
                              </option>
                              {asseteList?.map((it) => (
                                <option value={it?.id} key={it?.id}>{it?.title}</option>
                              ))}
                            </select>
                            {errors?.assets?.[index]?.asset_type_id?.message && <p className="error-msg">{errors?.assets?.[index]?.asset_type_id?.message}</p>}
                          </div>
                        </td>
                        <td>
                          <div className="td-inline-input-value">
                            <input
                              type="number"
                              className="form-control"
                              readOnly=""
                              value={assete_type_details[index]?.quantity}
                              defaultValue={0}
                              name="quantity"
                              {...register(
                                `assets.${index}.quantity`,
                                {
                                  onChange: (event) =>
                                    set_assete_type_details((pre) => ({
                                      ...pre,
                                      [index]: {
                                        ...assete_type_details[index],
                                        quantity: event.target.value,
                                      },
                                    })),
                                }
                              )}
                            />
                            {errors?.assets?.[index]?.quantity?.message && <p className="error-msg">{errors?.assets?.[index]?.quantity?.message}</p>}
                          </div>
                        </td>
                        <td>
                          <div className="td-action-textSolid-btns">
                            {
                              index === 0 ? (
                                <button type="button" className="themeBtn add-btn"
                                  onClick={() =>
                                    append({
                                      asset_type_id: "",
                                      quantity: "0"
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
                              )
                            }

                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="form-group">
                <label>Description</label>
                <Controller
                  name="description"
                  control={control} // Make sure 'control' is from useForm()
                  defaultValue=""
                  render={({ field }) => (
                    <ReactQuill
                      {...field}
                      onChange={(value) => field.onChange(value)}
                      value={field.value}
                    />
                  )}
                />
                {errors?.description?.message && <p className="error-msg">{errors?.description?.message}</p>}

              </div>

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
