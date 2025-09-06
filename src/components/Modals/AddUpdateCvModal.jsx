import React, { useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import ToastHot, { toast } from "react-hot-toast";

import useGlobalStore from "../../hooks/useGlobalStore";
import { EditPayment, UpdateCv } from '../../actions/mainAction';
import Loader from '../../utils/Loader';


const AddUpdateCvModal = ({ editId, callbackfunc, type }) => {
    const imageRef = useRef();
    const { TOGGLE_ADD_UPDATE_CV_MODAL, toggleForModal } = useGlobalStore();
    const [image, setImage] = useState(null);
    const [previewImage, setPreviewImage] = useState(null);

    const handleClose = () => toggleForModal('TOGGLE_ADD_UPDATE_CV_MODAL')//dispatch({ type: 'TOGGLE_ADD_UPDATE_CV_MODAL' });
    const handleNotClose = () => console.log("Not Close Modal")
    const [updateLoader, setUpdateLoader] = useState(false)

    const makePaymentHandler = async () => {

        setUpdateLoader(true);
        let newData = new FormData();
        if (image) {
            newData.append("file", image);

        } else {
            return ToastHot.error("Choose a doc");
        }
        newData.append("admission_id", editId);
        newData.append("type", type);
        const response = await UpdateCv(newData);
        if (response && response.status === 200) {
            ToastHot.success("Successfully Updated");
            imageRef.current.value = null;
            setPreviewImage(null);
            setUpdateLoader(false);
            handleClose()
            callbackfunc()
        } else {
            ToastHot.error("Something went wrong");
            setUpdateLoader(false);
        }

    };
    return (
        <div>
            <Dialog
                open={TOGGLE_ADD_UPDATE_CV_MODAL}
                onClose={handleClose}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
            >
                <DialogTitle id="alert-dialog-title">
                    {type == "id_card" ? 'Update Id Card' : "Update Cv"}
                </DialogTitle>
                <DialogContent>
                    <div className="row">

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
                                <div className="col-md-4">
                                    <div className="imgViewDiv">
                                        {/* <img
                                            src={
                                                previewImage ??
                                                "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"
                                            }
                                            style={{ height: "200px", width: "200px" }}
                                            alt=""
                                        /> */}
                                        {/* <span>{previewImage}</span> */}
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
                            type == "id_card" ? 'Update Id Card' : "Update Cv"
                        )}
                    </button>
                </DialogActions>
            </Dialog>
        </div>
    );
}

export default AddUpdateCvModal;