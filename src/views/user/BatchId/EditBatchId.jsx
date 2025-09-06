import React, { useEffect, useReducer, useRef, useState } from 'react';
import Loader from '../../../utils/Loader';
import { ZodError } from 'zod';
import { batchFormValidate, collegeFormValidate, streamFormValidate } from '../../../validation/adminFormValidate';
import { handelError } from '../../../helpers/common';
import toast from 'react-hot-toast';
import { AddCollegeHandler, EditBatchHandler, EditCollegeHandler, EditStreamHandler } from '../../../actions/mainAction';
import { useLocation } from 'react-router-dom';

                                                            
export default function EditBatchId() {
	const location = useLocation();
    const dataReceived = location.state;
	const imageRef = useRef();
	const [isLoading, setLoading] = useState(false)
	const [formData, setFormData] = useState({
		batchId: "",
		batchIdErr: false,
		batchIdErrMsg: "",
	});
	const [id, setId] = useState(dataReceived?.id||"")
	useEffect(()=>{
		if (dataReceived) {
			setFormData({
				batchId:dataReceived?.batch_id,
			})
			setId(dataReceived?.id)
			console.log('dataReceived',dataReceived)
		}
	},[dataReceived])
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
			batchFormValidate.parse(formData);
		} catch (error) {
			if (error instanceof ZodError) {
				handelError(error, setFormData);
			}
			return;
		}
		setLoading(true)
		let newData = new FormData()
		newData.append('batch_id', formData.batchId);
		newData.append('id',id)
		let responce = await EditBatchHandler(newData);
		if (responce?.data?.status === 200) {
			toast.success('Batch Id Edited Successfully')
			setLoading(false)

		} else if (responce?.data?.status === 422) {
			toast.error(responce?.data?.message)
			setLoading(false)

		} else if (responce?.data?.status === 400) {
			toast.error('Something Wrong')
			setLoading(false)

		}
	}

	return (
		<div className="createNewAccountPage">
			<div className="createNewAccountInner">
				<h1> Edit batch ID </h1>
				<form onSubmit={handleSubmit}>
					<div className="row">
						<div className="col-md-6">
							<div className="formGroup">
								<label>Batch ID</label>
								<div className="inputgroup ">
									<input type="text"
										className={formData.batchIdErr ? "form-control red-border" : "form-control"}
										id="batchId"
										value={formData.batchId}
										onChange={handelChange}
										name="batchId"
										placeholder=""
									/>
									{/* <img src="/images/user.svg" class="rightSide" /> */}
								</div>
								<p className="error-msg">{formData.batchIdErrMsg}</p>

							</div>
						</div>
						<div class="col-12">
							<button type='submit' className="themeBtn fullBtn" disabled={isLoading ? true : false} >
								{
									isLoading ? <Loader loaderWidth={"30px"} loaderHeight={"30px"} position={"relative"} /> : "SAVE"
								}
							</button>
						</div>
					</div>
				</form>
			</div>
		</div>
	)
}

