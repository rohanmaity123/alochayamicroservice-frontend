import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { getYearsArray, handelError } from '../../../helpers/common';
import { ZodError } from 'zod';
import { admissionFormValidate } from '../../../validation/admitionFormValidate';
import { AdmissionFormHandler, GetCollegeList, GetCourseList, GetSemesterList, GetStreamList } from '../../../actions/mainAction';
import Loader from '../../../utils/Loader';
import toast from 'react-hot-toast';
import { Alert, Dialog, DialogActions, DialogContent, DialogTitle, Divider } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';

const Report = () => {

    return (
        <>
            <Helmet>
                <title>Admission Form</title>
            </Helmet>
            <div className='dashboard-main admissionForm-wrapper-sec'>
                <div class="page-header-s1">
                    <div class="left">
                        <h3>Report</h3>
                    </div>
                </div>

                <div className='admissionForm-sec'>
                    <div className='custom-container'>
                        <div className='admissionForm-wrapper'>
                            <form>
                                <div className='row'>
                                    <div className='col-12 col-md-12'>
                                        <div className='form-group-sec'>
                                            <div className='row'>
                                                <div className='col-12 col-md-6'>
                                                    <div className='form-group'>
                                                        <label>Payment done before</label>
                                                        <input type='date' className='form-control' name=''></input>
                                                    </div>
                                                </div>
                                                <div className='col-12 col-md-6'>
                                                    <div className='form-group'>
                                                        <label>Total Amount Range</label>
                                                        <input type='text' className='form-control' name=''></input>
                                                    </div>
                                                </div>
                                                <div className='col-xs-12'>
                                                    <div className="d-flex justify-content-center">
                                                        <button type="button" className="themeBtn">NEXT</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </form>
                        </div>
                    </div>
                </div>


            </div>
        </>
    );
}

export default Report;
