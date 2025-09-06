import React, { useEffect, useReducer, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import ToastHot, { toast } from "react-hot-toast";

import useGlobalStore from "../../hooks/useGlobalStore";
import { EditPayment, GetCertificateTitleList, GetNoteList, UpdateCv, UploadMultipleCertificate } from '../../actions/mainAction';
import Loader from '../../utils/Loader';
import Reducer from '../../services/Reducer';
import Validator from '../../utils/Validation';

const initState = {
    title: "",
    description: "",
    loading: false,
    validate: false,
};
const generalState = {
    titleErrBlank: false,
    descriptionErrBlank: false,
};
const AddUpdateCertificateModal = ({ editId, callbackfunc }) => {
    const imageRef = useRef();
    const [state, dispatch] = useReducer(Reducer, initState);
    const [stateForErr, dispatchForErr] = useReducer(Reducer, generalState);
    const [titledata, setTitleData] = useState([])
    const { TOGGLE_ADD_UPDATE_CERTIFICATE_MODAL, toggleForModal } = useGlobalStore();
    const [image, setImage] = useState([]);
    const [previewImage, setPreviewImage] = useState([]);

    const handleClose = () => toggleForModal('TOGGLE_ADD_UPDATE_CERTIFICATE_MODAL')//dispatch({ type: 'TOGGLE_ADD_UPDATE_CERTIFICATE_MODAL' });
    const handleNotClose = () => console.log("Not Close Modal")
    const [updateLoader, setUpdateLoader] = useState(false)

    useEffect(() => {
        getTitleList()
    }, [])
    const getTitleList = async () => {
        const response = await GetCertificateTitleList();
        if (response && response.data) {
            if (response.data.status === 200) {

                setTitleData(response?.data?.data);

            }
        } else {
            console.log("error");
        }
    };
    const makePaymentHandler = async () => {
        setUpdateLoader(true);
        let newData = new FormData();

        if (image.length === 0) {
            ToastHot.error("Choose at least one file");
            setUpdateLoader(false);
            return;
        }

        image.forEach((file) => {
            newData.append("files[]", file); // Assuming your backend supports multiple files via file[]
        });

        newData.append("certificate_master_id", state.title);
        newData.append("admission_id", editId);

        const response = await UploadMultipleCertificate(newData);

        if (response && response.status === 200) {
            ToastHot.success("Successfully Updated");
            imageRef.current.value = null;
            setImage([]);
            setPreviewImage([]);
            setUpdateLoader(false);
            handleClose();
            callbackfunc();
        } else {
            ToastHot.error("Something went wrong");
            setUpdateLoader(false);
        }
    };

    const getData = (e) => {
        if (e.target.name === "title") {
            if (!Validator.text(e.target.value)) {
                dispatchForErr({
                    type: "VALIDATECHECK",
                    payload: { name: "titleErrBlank", value: true },
                });
            } else {
                dispatchForErr({
                    type: "VALIDATECHECK",
                    payload: { name: "titleErrBlank", value: false },
                });
            }
        }
        dispatch({ type: "ONCHANGE", payload: e });
    };
    return (
        <div>
            <Dialog
                open={TOGGLE_ADD_UPDATE_CERTIFICATE_MODAL}
                onClose={handleClose}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
            >
                <DialogTitle id="alert-dialog-title">
                    Update Certificate
                </DialogTitle>
                <DialogContent>
                    <div className="update-ref-number-preview-wrapper">
                        {/* <div className="image-container">
                            <div className="img-box">
                                <img src={previewImage} />
                            </div>
                        </div> */}
                        <div className="text-container">
                            <div className="row">
                                <div className="col-12 col-md-12">
                                    <div className="form-group">
                                        <label>Title</label>
                                        <select
                                            className="form-control"
                                            name="title"
                                            value={state.title}
                                            onChange={getData}
                                        >
                                            <option value={""}>Select...</option>
                                            {
                                                titledata?.length > 0 &&
                                                titledata?.map((it, ind) => {
                                                    return (
                                                        <option key={ind} value={it?.id}>{it?.title}</option>
                                                    )
                                                })
                                            }

                                        </select>
                                        {stateForErr.titleErrBlank && (
                                            <p className="error-msg">Title is required.</p>
                                        )}
                                    </div>
                                </div>
                                <div className="col-xs-12">
                                    <div className="mb-3">
                                        <label>Upload File</label>
                                        <input
                                            type="file"
                                            id="image"
                                            ref={imageRef}
                                            multiple
                                            onChange={(e) => {
                                                const files = Array.from(e.target.files);
                                                setImage(files);
                                                setPreviewImage(files.map(file => URL.createObjectURL(file)));
                                            }}
                                            className="form-control"
                                            name="paymentFile"
                                        />
                                        <div className="col-md-4">
                                            <div className="imgViewDiv">
                                                {previewImage?.length > 0 && (
                                                    <div className="d-flex flex-wrap gap-2 mt-2">
                                                        {previewImage.map((src, index) => (
                                                            <img
                                                                key={index}
                                                                src={src}
                                                                alt={`preview-${index}`}
                                                                style={{ height: "100px", width: "100px", objectFit: "cover", borderRadius: "8px" }}
                                                            />
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </DialogContent>
                <DialogActions>
                    <button
                        className="themeBtnOutline"
                        onClick={handleClose}
                    >
                        Close
                    </button>
                    <button className="themeBtn" onClick={makePaymentHandler} autoFocus>
                        {updateLoader ? (
                            <Loader
                                loaderWidth={"30px"}
                                loaderHeight={"30px"}
                                position={"relative"}
                            />
                        ) : (
                            "Update Certificate"
                        )}
                    </button>
                </DialogActions>
            </Dialog>
        </div>
    );
}

export default AddUpdateCertificateModal;