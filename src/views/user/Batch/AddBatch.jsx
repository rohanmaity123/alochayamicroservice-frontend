import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {batchFormValidate} from '../../../validation/adminFormValidate';
import Loader from '../../../utils/Loader';
import { ZodError } from 'zod';
import { handelError } from '../../../helpers/common';
import { AddBatchHandler } from '../../../actions/mainAction';
import toast from 'react-hot-toast';

export default function AddBatch() {
    const navigate = useNavigate();
    const [isLoading, setLoading] = useState(false);
    const [formData,setFormData]=useState({
        name:"",
        nameErr:false,
        nameErrMsg:""
    });
    const handleChange=(_event)=>{
        setFormData((_prevState)=>({
          ..._prevState,
          [_event.target.name]:_event.target.value,
          [`${_event.target.name}Err`]:false,
          [`${_event.target.name}ErrMsg`]:"",
        }));
    };
    const handleSubmit= async(_e)=>{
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
      let responce = await AddBatchHandler(newData);
      console.log('responce',responce?.data)
      if(responce?.data?.status === 200){
        toast.success('Batch Added Successfully')
        setFormData({
          name:"",
          nameErr:false,
          nameErrMsg:""
        })
        setLoading(false)
        navigate('/user/all-batch')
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
        <h3>Add Batch</h3>
      </div>
     </div>
      <div className="addSemesterPage">
        <div className="addSemesterInner">
          <form onSubmit={handleSubmit}>
            <div className="row">
               <div className="col-md-6">
                <div className="formGroup">
                  <label>Batch</label>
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
