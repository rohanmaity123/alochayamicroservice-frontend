import React, { useEffect, useReducer, useRef, useState } from 'react';
import Loader from '../../../utils/Loader';
import { ZodError } from 'zod';
import { asseteFormValidate, leaveFormValidate } from '../../../validation/adminFormValidate';
import { handelError } from '../../../helpers/common';
import toast from 'react-hot-toast';
import { AddCollegeHandler, EditAsseteTypeHandler, EditExpensecategoryHandler, EditExpenseHandler, EditLeaveTypeHandler, EditTagHandler, } from '../../../actions/mainAction';
import { useLocation, useNavigate } from 'react-router-dom';


export default function EditExpenseCategory() {
	const location = useLocation();
	const dataReceived = location.state;
	const navigate = useNavigate()

	const imageRef = useRef();
	const [isLoading, setLoading] = useState(false)
	const [formData, setFormData] = useState({
		name: "",
		nameErr: false,
		nameErrMsg: "",
	});
	const [id, setId] = useState(dataReceived?.id || "")
	useEffect(() => {
		if (dataReceived) {
			setFormData({
				name: dataReceived?.title,
			})
			setId(dataReceived?.id)
			console.log('dataReceived', dataReceived)
		}
	}, [dataReceived])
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
			leaveFormValidate.parse(formData);
		} catch (error) {
			if (error instanceof ZodError) {
				handelError(error, setFormData);
			}
			return;
		}
		setLoading(true)
		let responce = await EditExpensecategoryHandler({ id, title: formData.name });
		console.log('response', responce?.data)
		if (responce?.data?.status === 200) {
			toast.success('Expense Category Edited Successfully')
			setLoading(false)
			navigate('/user/all-ExpenseCategory')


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
				<h1> Edit Expense Category </h1>
				<form onSubmit={handleSubmit}>
					<div className="row">
						<div className="col-md-6">
							<div className="formGroup">
								<label>Expense Category</label>
								<div className="inputgroup ">
									<input type="text"
										className={formData.nameErr ? "form-control red-border" : "form-control"}
										id="name"
										value={formData.name}
										onChange={handelChange}
										name="name"
										placeholder=""
									/>
									{/* <img src="/images/user.svg" class="rightSide" /> */}
								</div>
								<p className="error-msg">{formData.nameErrMsg}</p>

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

