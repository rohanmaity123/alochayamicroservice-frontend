import React, { useState,useEffect } from 'react'
import { useNavigate ,useLocation} from 'react-router-dom'
import {batchFormValidate} from '../../../validation/adminFormValidate';
import Loader from '../../../utils/Loader';
import { ZodError } from 'zod';
import { handelError } from '../../../helpers/common';
import { AddBatchHandler, EditBatchHandler } from '../../../actions/mainAction';
import toast from 'react-hot-toast';

export default function EditBatch() { //edit batch function
    const location = useLocation();
    const dataReceived = location.state;
    const [isLoading, setLoading] = useState(false);
    const [formData,setFormData]=useState({
        name:"",
        nameErr:false,
        nameErrMsg:""
    });
    const [id,setId]=useState(dataReceived?.id ||""); // batch id for get and set the batch data
       useEffect(()=>{
        if(dataReceived){
          setFormData({
            name:dataReceived?.name,
          })
          setId(dataReceived?.id)
          console.log('datarecived',dataReceived);
        }
       },[dataReceived]);

    const handleChange=(_event)=>{ //batch name input change handler
        setFormData((_prevState)=>({
          ..._prevState,
          [_event.target.name]:_event.target.value,
          [`${_event.target.name}Err`]:false,
          [`${_event.target.name}ErrMsg`]:"",
        }));
    };
    
    const handleSubmit= async(_e)=>{ // batch edit form onSubmit function
      _e.preventDefault();
      try {
        batchFormValidate.parse(formData)
      } catch (error) {
        if(error instanceof ZodError){
          handelError(error,setFormData)
        }
        return;
      }
      setLoading(true)
      let newData = new FormData();
      newData.append('name',formData.name);
      newData.append('batch_id',id);
      let responce = await EditBatchHandler(newData);
      console.log('responce',responce?.data)
      if(responce?.data?.status === 200){
        toast.success('Batch Edited Successfully')
        setLoading(false) 
      }else if(responce?.data?.status ===422){
        toast.error(responce?.data?.message);
        setLoading(false);
      }else if(responce?.data?.status === 400){
        toast.error("Something wrong");
        setLoading(false)
      }
    }


  return (
   <div className="dashboard-main">
     <div className="title">
      <div className="left">
        <h3>Edit Batch</h3>
      </div>
     </div>
      <div className="addSemesterPage">
        <div className="addSemesterInner">
          {/* Edit Form for batch */}
          <form onSubmit={handleSubmit}>
            <div className="row">
               <div className="col-md-6">
                <div className="formGroup">
                  <label>Batch Name</label>
                  <div className="inputgroup">
                    <input type='text'
                    className={formData.nameErr ? "form-control red-border ":"form-control"}
                    id="name"
                    value={formData.name}
                    onChange={handleChange}
                    name="name"
                    placeholder=""
                    />
                  </div>
                  <p className='error-msg'>{formData.nameErrMsg}</p>
                </div>
               </div>
               <div className="col-xs-12">
                <button type='submit' className='themeBtn minWidth-150' disabled={isLoading? true:false} >
                  {
                  isLoading ? <Loader loaderWidth={"30px"} loaderHeight={"30px"} position={"relative"}/>:"SAVE"
                  }
                </button>
               </div>
            </div>
          </form>
        </div>
      </div>
   </div>
  )
}
