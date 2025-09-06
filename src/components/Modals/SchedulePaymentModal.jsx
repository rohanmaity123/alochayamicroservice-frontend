import React from 'react';
import useGlobalStore from "../../hooks/useGlobalStore";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { RiCloseLargeFill } from 'react-icons/ri';

const SchedulePaymentModal = (props) => {

  const { TOGGLE_SCHEDULE_PAYMENT_MODAL, toggleForModal } = useGlobalStore();

  const handleClose = () => toggleForModal('TOGGLE_SCHEDULE_PAYMENT_MODAL')//dispatch({ type: 'TOGGLE_SCHEDULE_PAYMENT_MODAL' });
  const handleNotClose = () => console.log("Not Close Modal")


  return (
    <>

      <Dialog
        open={TOGGLE_SCHEDULE_PAYMENT_MODAL}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="theme-modal-s1"
      >
        <div className="theme-modal-header">
          <DialogTitle id="alert-dialog-title" className="dialog-title">
            Scheduled Payments
          </DialogTitle>
          <button
            className="close"
            onClick={() => handleClose()}
          >
            <RiCloseLargeFill />
          </button>
        </div>
        <DialogContent className="theme-modal-body">
          <div className="row">
            <div className="col-12 col-md-12">
              <div className="form-group">
                <label>Due Amount</label>
                <input type="text" className="form-control" />
              </div>
            </div>
            <div className="col-12 col-md-12">
              <div className="form-group">
                <label>How Many Payment</label>
                <select className="form-control">
                  <option>1 Installments</option>
                  <option>2 Installments</option>
                  <option selected>3 Installments</option>
                </select>
              </div>
            </div>
            <div className="col-12 col-md-12">
              <div className="form-group">
                <label htmlFor="">1 Installment</label>
                <div className="installment-input-with-date">
                  <div className="input-col">
                    <input type="text" className="form-control" />
                  </div>
                  <div className="date-col">
                    <input type="date" className="form-control" />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-12">
              <div className="form-group">
                <label htmlFor="">2 Installment</label>
                <div className="installment-input-with-date">
                  <div className="input-col">
                    <input type="text" className="form-control" />
                  </div>
                  <div className="date-col">
                    <input type="date" className="form-control" />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-12">
              <div className="form-group">
                <label htmlFor="">3 Installment</label>
                <div className="installment-input-with-date">
                  <div className="input-col">
                    <input type="text" className="form-control" />
                  </div>
                  <div className="date-col">
                    <input type="date" className="form-control" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
        <DialogActions className="theme-modal-footer">
          <button
            className="themeBtnOutline"
            onClick={() => handleClose()}
          >
            Close
          </button>
          <button className="themeBtn">Submit</button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default SchedulePaymentModal;