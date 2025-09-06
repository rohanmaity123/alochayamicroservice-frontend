import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import * as YUP from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import {
    CreateB2BInvoice,
    CreateProject,
    GetCollegeList,
    getProjectdataById,
    GetStreamList,
    UpdateProjectData,
} from "../../../actions/mainAction";
import toast from "react-hot-toast";
import Select from "react-select";
import DatePicker from "react-datepicker";
import moment from "moment";
import { GetStafList } from "../../../actions/authAction";
import ReactQuill from "react-quill";


export default function UpdateProject() {
    const navigate = useNavigate();
    const [isLoading, setLoading] = useState(false);
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const id = queryParams.get("id") || "";

    const [collegeList, setCollegeList] = useState([]);
    const [streamList, setStreamList] = useState([]);
    const [streamId, setStreamId] = useState([]);
    const [date, setdate] = useState("");
    const [remarks, setRemarks] = useState("");
    const [files, setFiles] = useState([]);
    const [projectManager, setProjectManager] = useState([]);
    const [status, setStatus] = useState("")
    const handleFileChange = (event) => {
        const selected = Array.from(event.target.files);

        // Optional: prevent duplicates by name
        const newFiles = selected.filter(
            (file) => !files.some((existing) => existing.name === file.name)
        );

        setFiles((prev) => [...prev, ...newFiles]);
    };

    const handleRemoveFile = (indexToRemove) => {
        setFiles((prevFiles) => prevFiles.filter((_, index) => index !== indexToRemove));
    };

    const getListFormat = (listFromApi, labelName) => {
        return listFromApi.map((data) => {
            return { id: data.id, label: data[labelName], value: data.id };
        });
    };

    const handleGetStreamList = useCallback(async () => {
        const response = await GetStafList({ searchTerm: "", page: 1, limit: 1000 });
        if (response && response?.data) {
            if (response?.data?.status === 200) {
                setStreamList(response?.data?.data);
            } else {
            }
        }
    }, []);
    useMemo(() => handleGetStreamList(), [handleGetStreamList]);


    const formSchema = YUP.object().shape({
        name: YUP.string().required("Enter project name"),
        description: YUP.string().optional(),
    });

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        control,
        watch,
        setValue
    } = useForm({
        resolver: yupResolver(formSchema),
        mode: "all",
        defaultValues: {
            name: "",
            description: ""
        },
    });
    useEffect(() => {
        if (id) {
            getProjectdataById({ projectId: id }).then((details) => {
                console.log('details.data)', details.data?.data?.assignees)
                if (details.data) {
                    setValue('name', details.data?.data?.name)
                    setValue('description', details.data?.data?.description)
                    setStreamId(details.data?.data?.assignees?.length > 0 ? details.data?.data?.assignees.map((it) => ({
                        label: it?.first_name + " " + it?.last_name,
                        value: it?.id,
                    })) : [])
                    setProjectManager(details.data?.data?.project_managers?.length > 0 ? details.data?.data?.project_managers.map((it) => ({
                        label: it?.first_name + " " + it?.last_name,
                        value: it?.id,
                    })) : [])
                    setStatus(details.data?.data?.status || "")
                }
            })
        }
    }, [setValue, id])



    const onSubmit = (data) => {
        const formDate = new FormData();
        // if (!files.length) {
        //     toast.error("Please select at least one file");
        //     return;
        // }


        formDate.append("name", data.name);
        formDate.append("description", data.description);
        formDate.append("assignees", streamId.map((it) => it.value).join(","));
        formDate.append("project_managers", projectManager.map((it) => it.value).join(","));
        formDate.append("status", status);
        files.forEach((file, index) => {
            formDate.append("files[]", file); // or `formData.append("file_" + index, file)`
        });
        setLoading(true);
        UpdateProjectData(formDate, id)
            .then((response) => {
                if (response && response.status == 200) {
                    toast.success(response.data.message);
                    reset();
                    navigate("/user/project-list");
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
                    <h3>Update Project</h3>
                </div>
            </div>
            <div className="addSemesterPage b2b-add-page">
                <div className="addSemesterInner">
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="row">
                            <div className="col-6 col-md-6">
                                <div className="formGroup">
                                    <label>Project Name</label>
                                    <div className="inputgroup">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Project Name"
                                            {...register("name")}
                                        />
                                        {errors.name && (
                                            <p className="error-msg">{errors.name.message}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="col-6 col-md-6">
                                <div className="form-group">
                                    <label>Assigned to</label>
                                    <Select
                                        defaultValue={streamId}
                                        isMulti
                                        name="stream"
                                        value={streamId}
                                        options={
                                            streamList?.map((it) => ({
                                                label: it?.first_name + " " + it?.last_name,
                                                value: it?.id,
                                            })) || []
                                        }
                                        className="basic-multi-select"
                                        classNamePrefix="select"
                                        onChange={(item) => {
                                            setStreamId(item);
                                        }}
                                    />
                                    {/* <p className="error-msg">{formData?.streamErrMsg}</p> */}
                                </div>
                            </div>



                            <div className="form-group">
                                <label>Project Description</label>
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
                                {/* <textarea
                                    type="text"
                                    style={{ height: "100px" }}
                                    className="form-control"
                                    {...register("description")}
                                ></textarea> */}

                            </div>
                            <div className="col-6 col-md-6">
                                <div className="form-group">
                                    <label>Project Manager</label>
                                    <Select
                                        defaultValue={projectManager}
                                        isMulti
                                        name="stream"
                                        value={projectManager}
                                        options={
                                            streamList?.map((it) => ({
                                                label: it?.first_name + " " + it?.last_name,
                                                value: it?.id,
                                            })) || []
                                        }
                                        className="basic-multi-select"
                                        classNamePrefix="select"
                                        onChange={(item) => {
                                            setProjectManager(item);
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="col-6 col-md-6">
                                <div className="form-group">
                                    <label>Status</label>
                                    <select className="form-control"
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                    >
                                        <option value="completed">Completed</option>
                                        <option value="pending">Pending</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>
                            </div>
                            {/* <div className="col-sx-12 col-md-4">
                                <div className="formGroup">
                                    <label htmlFor="">Upload File</label>
                                    <input
                                        type="file"
                                        className="form-control file-upload"
                                        multiple
                                        onChange={handleFileChange}
                                    />
                                    <div className="file-preview-list" style={{ marginTop: '1rem' }}>
                                        {files.map((file, index) => {
                                            const isImage = file.type.startsWith('image/');
                                            const fileURL = isImage ? URL.createObjectURL(file) : null;

                                            return (
                                                <div
                                                    key={index}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        border: '1px solid #ccc',
                                                        padding: '8px',
                                                        marginBottom: '8px',
                                                        borderRadius: '6px',
                                                        gap: '10px',
                                                    }}
                                                >
                                                    {isImage ? (
                                                        <img
                                                            src={fileURL}
                                                            alt={file.name}
                                                            style={{ width: 50, height: 50, objectFit: 'cover' }}
                                                        />
                                                    ) : (
                                                        <div
                                                            style={{
                                                                width: 50,
                                                                height: 50,
                                                                backgroundColor: '#eee',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: 24,
                                                                borderRadius: '4px',
                                                            }}
                                                        >
                                                            📄
                                                        </div>
                                                    )}

                                                    <div style={{ flexGrow: 1 }}>
                                                        <strong>{file.name}</strong>
                                                        <div style={{ fontSize: '12px', color: '#777' }}>{file.type}</div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveFile(index)}
                                                        style={{
                                                            border: 'none',
                                                            background: 'transparent',
                                                            color: 'red',
                                                            fontSize: '16px',
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div> */}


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
