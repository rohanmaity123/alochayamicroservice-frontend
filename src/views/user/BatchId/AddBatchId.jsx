import React, { useEffect, useReducer, useRef, useState } from 'react';
import Loader from '../../../utils/Loader';
import { ZodError } from 'zod';
import { adminFormValidate, batchFormValidate, collegeFormValidate, streamFormValidate } from '../../../validation/adminFormValidate';
import { handelError } from '../../../helpers/common';
import toast from 'react-hot-toast';
import { AddBatchHandler, AddCollegeHandler, AddStreamHandler } from '../../../actions/mainAction';
import { useNavigate } from 'react-router-dom';


export default function AddBatchId() {
	const imageRef = useRef();
	const navigate = useNavigate()
	const [isLoading, setLoading] = useState(false)
	const [formData, setFormData] = useState({
		batchId: "",
		batchIdErr: false,
		batchIdErrMsg: "",
	});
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
		let responce = await AddBatchHandler(newData);
		console.log('response', responce?.data)
		if (responce?.data?.status === 200) {
			toast.success('Batch ID added Successfully')
			setFormData({
				batchId: "",
				batchIdErr: false,
				batchIdErrMsg: "",
			})
			setLoading(false)
			navigate('/user/allBatch-list')
		} else if (responce?.data?.status === 422) {
			toast.error(responce?.data?.message)
			setLoading(false)

		} else if (responce?.data?.status === 400) {
			toast.error('Something Wrong')
			setLoading(false)

		}
	}

	return (
		<div className='dashboard-main'>
			<div class="title">
				<div class="left">
					<h3>Add Batch ID</h3>
				</div>
			</div>
			<div className="addSemesterPage">
				<div className="addSemesterInner">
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
							<div class="col-xs-12">
								<button type='submit' className="themeBtn minWidth-150" disabled={isLoading ? true : false} >
									{
										isLoading ? <Loader loaderWidth={"30px"} loaderHeight={"30px"} position={"relative"} /> : "SAVE"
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

