import React, { useState, useEffect, useReducer } from 'react';
import useAuth from '../../../hooks/useAuth';
import { Helmet } from 'react-helmet';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useGlobalStore from '../../../hooks/useGlobalStore';

// import { AllUserSearchAccountList, ChangeStatusAccount, ChangeStatusForMacSettingsApi, DeleteAnyAccount } from '../../../actions/authAction';
import Typography from '@mui/material/Typography';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import LoadingScreen from '../../../components/LoadingScreen';
import ToastHot from 'react-hot-toast';
import { confirmAlert } from 'react-confirm-alert'; // Import
import 'react-confirm-alert/src/react-confirm-alert.css'; // Import css
import Reducer from '../../../services/Reducer';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { Alert, Button, Divider, IconButton } from '@mui/material';
import { AddPayment, DeleteAdmissionFormHandler, DeleteCollegeHandler, DeleteCourseHandler, DeleteSemesterHandler, DeleteStreamHandler, downLoadAdmissionFormData, ExportAdmissions, getAdmissionFormData, GetAdmissionList, GetCollegeList, GetCourseList, GetNoteList, GetSemesterList, GetStreamList } from '../../../actions/mainAction';
import Loader from '../../../utils/Loader';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import moment from 'moment';

const initState = {
    searchTerm: '',
    SubscriptionsList: '',
    totalItem: '',
    loading: false,
    validate: false
};


export default function PreviewAdmission() {
    const location = useLocation();
    const dataReceived = location?.state;
    const [admissiondata, setAdmissionData] = useState({})
    const [noteList, setNoteData] = useState([])

    console.log('fdfd', dataReceived)
    useEffect(() => {
        getAdmissionData()
        getNoteList()
    }, []);

    const getAdmissionData = async () => {
        const response = await getAdmissionFormData({ admission_id: dataReceived });
        if (response && response.data) {
            if (response.data.status === 200) {
                setAdmissionData(response?.data?.data)
            } else {

            }

        } else {
            console.log('error')
        }
    }
    const getNoteList = async () => {
        const response = await GetNoteList({ admission_id: dataReceived });
        if (response && response.data) {
            if (response.data.status === 200) {
                setNoteData(response?.data?.data)
            } else {

            }

        } else {
            console.log('error')
        }
    }
    const handleDownload = (filePath) => {
        const fileUrl = filePath; // Replace with your file URL
        const link = document.createElement("a");
        link.href = fileUrl;
        link.setAttribute("download", "file.pdf"); // Set the name of the downloaded file
        document.body.appendChild(link);
        link.click();
        link.remove();
    };
    const downloadAdmissionForm = async () => {
        const response = await downLoadAdmissionFormData({ admission_id: dataReceived });
        if (response && response.data) {
            if (response.data.status === 200) {
                console.log('download response', response)
                // window.location.href = response.data.path;
                window.open(response.data.path, '_blank');
                // handleDownload(response.data.path)
            } else {

            }

        } else {
            console.log('error')
        }
    }
    return (
        <>
            <Helmet>
                <title>Preview Admission</title>
            </Helmet>

            <div className='dashboard-main admissionForm-wrapper-sec'>
                <div class="page-header-s1">
                    <div class="left">
                        <h3>Preview Admission</h3>
                    </div>
                </div>
                <div className='admissionForm-sec'>
                    <div className='custom-container'>
                        <div className='admissionForm-wrapper'>
                            <div className='row'>
                                <div className='col-12 col-md-12'>
                                    <div className='form-group-sec'>
                                        <Alert variant="filled" severity="success"
                                            sx={{ justifyContent: 'center' }}
                                        >
                                            Your admission has been confirmed
                                        </Alert>
                                        <div className='form-group-title'>
                                            <h3>Personal Details</h3>
                                        </div>
                                        <Divider sx={{ marginBottom: 3, backgroundColor: '#ced4da' }} />
                                        <div className='priview-content'>
                                            <div className='priview-content-row'>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Name</h6>
                                                        <p>{admissiondata?.name}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Date of Birth</h6>
                                                        <p>{moment(admissiondata?.dob).format('DD-MM-YYYY')}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Gender</h6>
                                                        <p>{admissiondata?.gender}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Email</h6>
                                                        <p>{admissiondata?.email}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Phone Number</h6>
                                                        <p>{admissiondata?.phone}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Present Address</h6>
                                                        <p>{admissiondata?.present_address}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Permanent Address</h6>
                                                        <p>{admissiondata?.permanent_address}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>College</h6>
                                                        <p>{admissiondata?.college}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Stream</h6>
                                                        <p>{admissiondata?.stream}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Semester</h6>
                                                        <p>{admissiondata?.semester}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Passout Year</h6>
                                                        <p>{admissiondata?.passout_year}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className='col-12 col-md-12'>
                                    <div className='form-group-sec'>
                                        <div className='form-group-title'>
                                            <h3>Guardian Details</h3>
                                        </div>
                                        <Divider sx={{ marginBottom: 3, backgroundColor: '#ced4da' }} />
                                        <div className='priview-content'>
                                            <div className='priview-content-row'>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Name</h6>
                                                        <p>{admissiondata?.guardian_name}</p>
                                                    </div>
                                                </div>

                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Relation</h6>
                                                        <p>{admissiondata?.guardian_relation}</p>
                                                    </div>
                                                </div>

                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Phone Number</h6>
                                                        <p>{admissiondata?.guardian_phone}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className='col-12 col-md-12'>
                                    <div className='form-group-sec'>
                                        <div className='form-group-title'>
                                            <h3>Course Details</h3>
                                        </div>
                                        <Divider sx={{ marginBottom: 3, backgroundColor: '#ced4da' }} />
                                        <div className='priview-content'>
                                            <div className='priview-content-row'>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Course</h6>
                                                        <p>{admissiondata?.course}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Duration</h6>
                                                        <p>{admissiondata?.duration}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Class Mode</h6>
                                                        <p>{admissiondata?.class_mode}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Payment Mode</h6>
                                                        <p>{admissiondata?.initial_payment_type}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Total Fees</h6>
                                                        <p>{admissiondata?.actual_fees}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Initial Payment</h6>
                                                        <p>{admissiondata?.initial_payment}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Pending Payment</h6>
                                                        <p>{admissiondata?.pending_payment}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Total Paid</h6>
                                                        <p>{admissiondata?.total_paid}</p>
                                                    </div>
                                                </div>
                                                <div className='priview-content-col'>
                                                    <div className='box'>
                                                        <h6>Payment Slip</h6>
                                                        <img src={admissiondata?.initial_payment_slip}
                                                            style={{ height: '200px', width: '200px' }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className='col-12 col-md-12'>
                                    <div className='form-group-sec'>
                                        <div className='form-group-title'>
                                            <h3>Note Details</h3>
                                        </div>
                                        {noteList?.length > 0 &&
                                            noteList.map((data) => (
                                                <div>
                                                    <p>Title: {data.title}</p>
                                                    <p>Note: <p dangerouslySetInnerHTML={{ __html: data.note }}></p></p>
                                                </div>
                                            ))
                                        }
                                    </div>
                                </div>

                                <div className='col-12 col-md-12'>
                                    <div className='d-flex justify-content-center'>
                                        <button className='themeBtn' onClick={downloadAdmissionForm}><FileDownloadOutlinedIcon /> Download Receipt</button>
                                    </div>
                                </div>
                                <div className='col-12 col-md-12'>
                                    <div className='d-flex justify-content-center'>
                                        <Link to={'/user/alladmission-list'} className='themeBtn'>Back To Form</Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
