import api from "../services/Axios";
////////////////////////////////////////Dashboard////////////////////////////////////////////////////////
export const GetDashboardDetails = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`dashboard`, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------ Add College ----------------------------------------------------
export const AddCollegeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-college', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditCollegeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('edit-college', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteCollegeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('delete-college', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const MergeCollegesHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, }
  }
  return api.post('/merge-colleges', payload, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------- get College list ------------------------------------------------
export const GetCollegeList = (limit, page, searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-colleges?limit=${limit}&page=${page}&searchTerm=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetCollegeListV2 = (limit, page, searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/get-all-colleges?limit=${limit}&page=${page}&searchTerm=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
export const getCollegeSingleData = ({ id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`college-details/${id}`, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------- Stream ----------------------------------------------------------

export const AddStreamHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-stream', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditStreamHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('edit-stream', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteStreamHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('delete-stream', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetStreamList = (limit, page, searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-streams?limit=${limit}&page=${page}&searchTerm=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------- Assete Type ----------------------------------------------------------

export const AddAsseteTypeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-asset-type', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditAsseteTypeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`update-asset-type/${payload.id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteAsseteTypeHandler = (id, payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`delete-asset-type/${id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAsseteTypeList = (limit, page, searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-asset-types?limit=${limit}&page=${page}&search=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAsseteTypeSingle = (id) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-asset-type/${id}`, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------- Assete Type ----------------------------------------------------------

export const AddLeaveTypeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-leave-type', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditLeaveTypeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`update-leave-type/${payload.id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteLeaveTypeHandler = (id, payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`delete-leave-type/${id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetLeaveTypeList = (limit, page, searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-leave-types?limit=${limit}&page=${page}&search=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
//-------------------------------------------------------- Tag Type ----------------------------------------------------------
export const AddTagHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-user-tag', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditTagHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`update-user-tag/${payload.id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteTagHandler = (id, payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`delete-user-tag/${id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetTagList = (limit = "", page = "", searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-user-tags?limit=${limit}&page=${page}&search=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
//-------------------------------------------------------- Expense Type ----------------------------------------------------------
export const AddExpenseHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-expense-type', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditExpenseHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`update-expense-type/${payload.id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteExpenseHandler = (id, payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`delete-expense-type/${id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetExpenseList = (limit = "", page = "", searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-expense-types?limit=${limit}&page=${page}&search=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
//-------------------------------------------------------- Expense Category ----------------------------------------------------------
export const AddExpensecategoryHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-expense-category', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditExpensecategoryHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`update-expense-category/${payload.id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteExpensecategoryHandler = (id, payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`delete-expense-category/${id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetExpensecategoryList = (limit = "", page = "", searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-expense-categories?limit=${limit}&page=${page}&search=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------- Note Type ----------------------------------------------------------

export const AddNoteTypeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-note', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditNoteTypeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`update-note/${payload.id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteNoteTypeHandler = (id, payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`delete-note/${id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetNoteTypeList = (limit, page, searchTerm = "", typeOfRecord = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-notes?limit=${limit}&page=${page}&search=${searchTerm}&type_of_record=${typeOfRecord}`, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------- user type ----------------------------------------------------------
export const AddUserTypeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-user-type', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditUserTypeHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`update-user-type/${payload.id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteUserTypeHandler = (id, payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`delete-user-type/${id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetUserTypeList = (limit, page, searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-user-types?limit=${limit}&page=${page}&search=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------- Semester ----------------------------------------------------------

export const AddSemesterHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('add-semester', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditSemesterHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('edit-semester', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteSemesterHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('delete-semester', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetSemesterList = (limit, page, searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-semesters?limit=${limit}&page=${page}&searchTerm=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};

// ------------------------------------------------------- Course ----------------------------------------------------------

export const AddCourseHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('add-course', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditCourseHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('edit-course', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteCourseHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('delete-course', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetCourseList = (limit, page, searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-courses?limit=${limit}&page=${page}&searchTerm=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};

//--------------------------------------------------------- Batch ------------------------------------------------------------------
export const DeleteBatchHandeler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('delete-batch', payload, header).then(response => response)
    .catch(err => err?.response);
}


// --------------------------------------------------------- Admission Form --------------------------------------------------------

export const AdmissionFormHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-admission', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditAdmissionFormHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('edit-admission', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAdmissionList = ({ searchTerm, startDate, endDate, staff_id, created_by, page, limit, batchId, notassigned, not_completed_payment, courseId, collegeId, streamId, note }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-admissions?searchTerm=${searchTerm}&startDate=${startDate}&endDate=${endDate}&staff_id=${staff_id}&collegeId=${collegeId}&streamId=${streamId}&courseId=${courseId}&batchId=${batchId}&notassigned=${notassigned}&not_completed_payment=${not_completed_payment}&created_by=${created_by}&page=${page}&limit=${limit}&note=${note}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetTransactionList = ({ paymentType, startDate, endDate, page, limit }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`transaction-history?payment_type=${paymentType}&start_date=${startDate}&end_date=${endDate}&page=${page}&limit=${limit}`, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteAdmissionFormHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('delete-admission', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const ExportAdmissions = ({ name, searchTerm, startDate, endDate, staff_id, created_by, page, limit, not_completed_payment, batchId, notassigned, courseId, collegeId, streamId }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`export-admissions?name=${name}&searchTerm=${searchTerm}&startDate=${startDate}&endDate=${endDate}&staff_id=${staff_id}&collegeId=${collegeId}&streamId=${streamId}&courseId=${courseId}&batchId=${batchId}&notassigned=${notassigned}&not_completed_payment=${not_completed_payment}&created_by=${created_by}`, header).then(response => response)
    .catch(err => err?.response);
};

export const CreateB2BInvoice = (payload) => {
  const header = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      "Content-Type": "multipart/form-data"
    }
  }
  return api.post(`store-b2b-workorders`, payload, header).then(response => response).catch(err => err?.response);
};

export const DetailsB2BInvoice = (payload) => {
  const header = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    }
  }
  return api.get(`get-b2b-workorder/${payload}`, header).then(response => response).catch(err => err?.response);
};

export const UpdateB2BInvoice = (payload) => {
  const header = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      "Content-Type": "multipart/form-data"
    }
  }
  return api.post(`update-b2b-workorders`, payload, header).then(response => response).catch(err => err?.response);
};

export const CreateB2BExecutionInvoice = (payload) => {
  const header = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    }
  }
  return api.post(`store-b2b-workorder-detail-execution`, payload, header).then(response => response).catch(err => err?.response);
};

export const getAdmissionFormData = ({ admission_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-admission?admission_id=${admission_id}`, header).then(response => response)
    .catch(err => err?.response);
};
export const downLoadAdmissionFormData = ({ admission_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`download-payment-slip?admission_id=${admission_id}`, header).then(response => response)
    .catch(err => err?.response);
};
// --------------------------------------------------------- Payment --------------------------------------------------------

export const AddPayment = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-payment-to-admission', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditPayment = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('edit-single-payment-of-admission', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetPayment = ({ admissionId, searchTerm, startDate, endDate }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-payments-of-admission?admission_id=${admissionId}&searchTerm=${searchTerm}&startDate=${startDate}&endDate=${endDate}`, header).then(response => response)
    .catch(err => err?.response);
};
export const ScheduledPaymentAdd = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('/add-payment-schedule', payload, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------------ Logo --------------------------------------------------------------
export const GetLogoList = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get('get-company', header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------- batch ----------------------------------------------------------

export const AddBatchHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('add-batch', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditBatchHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('edit-batch', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditBatchDetailsHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('edit-batch', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const CompleteBatchDetailsHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('complete-batch', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteBatchHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('delete-batch', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetBatchList = (limit, page, searchTerm = "", batchType = "", status = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-batch?limit=${limit}&page=${page}&batch_type=${batchType}&searchTerm=${searchTerm}&status=${status === 'All' ? '' : status}`, header).then(response => response)
    .catch(err => err?.response);
};
export const ExportBatchList = (limit, page, searchTerm = "", batchType = "", status = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`export-batches?limit=${limit}&page=${page}&batch_type=${batchType}&searchTerm=${searchTerm}&status=${status === 'All' ? '' : status}`, header).then(response => response)
    .catch(err => err?.response);
};
export const ExportBatchDetails = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`export-batch-details`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetSingaleBatchInfo = (id, searchTerm) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`single-batch?id=${id}&searchTerm=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};

export const AssignBatch = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('assign-batch', payload, header).then(response => response)
    .catch(err => err?.response);
};

export const AddNoteFromAdmission = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('add-note', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const AddNoteFromCollege = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('add-college-note', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const AddNoteFromProject = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('add-project-note', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetProjectNoteList = ({ project_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-project-notes/${project_id}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetNoteList = ({ recordType = "" }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-notes?type_of_record=${recordType}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetCollegeNoteList = ({ college_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/get-college-notes/${college_id}?limit=10000&page=1&searchTerm&type_of_record&startDate&endDate`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetBatchNoteList = ({ batch_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/get-batch-notes/${batch_id}?limit=10000&page=1&searchTerm&type_of_record&startDate&endDate`, header).then(response => response)
    .catch(err => err?.response);
};
export const AddNoteFromBatch = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('add-batch-note', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const VarityOfNotes = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-note-types?search=&page=1&limit=5000`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetLeadNoteList = ({ leadId }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-lead-note/${leadId}`, header).then(response => response)
    .catch(err => err?.response);
};
export const AddNoteFromLead = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('add-lead-note', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetExportList = (page, limit) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-exports?page=${page}&limit=${limit}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetLeadsTitle = (page, limit, filterMember, searchTerm, selectedTagId) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-lead-titles?page=${page}&limit=${limit}&created_for=${filterMember}&search=${searchTerm}&lead_tag_id=${selectedTagId}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAllSchedulePayment = ({ admission_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/get-all-payment-schedule/${admission_id}`, header).then(response => response)
    .catch(err => err?.response);
};

export const GetAllSchedulePaymentAdmin = ({ startDate, endDate, page, limit }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/get-all-payment-schedule?startDate=${startDate}&endDate=${endDate}&limit=${limit}&page=${page}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAllFollowUpStatus = ({ startDate, endDate, page, limit, for_me_only }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/get-follow-up-notes?startDate=${startDate}&endDate=${endDate}&limit=${limit}&page=${page}&for_me_only=${for_me_only}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetB2bList = (limit, page, college_id = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/get-b2b-workorders?limit=${limit}&page=${page}&college_id=${college_id}`, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteB2BHandeler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/delete-b2b-workorder/${payload}`, header).then(response => response)
    .catch(err => err?.response);
}
// -------------------------------------------------Refarral Api -------------------------------------------------
export const AddRefarral = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`/store-refferal`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAllRefarral = (page = "", limit = "", staffId = "", admission_id = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/get-refferals?page=${page}&limit=${limit}&counsellor_id=${staffId}&admission_id=${admission_id}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetRefarralById = (id) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  console.log("myid no by : ", id)
  return api.get(`/get-refferal/${id}`, header).then(response => response)
    .catch(err => err?.response);
};
export const UpdateRefarral = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`/update-refferal`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteRefarral = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }

  return api.post(`/delete-refferal`, payload, header).then(responce => responce)
    .catch(err => err?.response);
}
export const SeminarFormHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('add-seminar', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const UpdateSeminarFormHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('update-seminar', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetSeminarList = ({ page, limit, to_date, form_date, facultyId, semesterId, streamId, collegeId }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-seminars?to_date=${to_date}&form_date=${form_date}&page=${page}&limit=${limit}&faculty_id=${facultyId}&semester_id=${semesterId}&stream_id=${streamId}&college_id=${collegeId}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetSeminarType = ({ searchTerm, page, limit }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-seminar-types?searchTerm=${searchTerm}&page=${page}&limit=${limit}`, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteSeminarFormHandler = (seminar_id) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`delete-seminar/${seminar_id}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetSeminarById = (seminar_id) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-seminar/${seminar_id}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetLeadExcel = ({ page, limit, leadType = "", search, college_id, stream_id, year_of_pass, lead_title_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-leads?page=${page}&limit=${limit}&leadType=${leadType}&college_id=${college_id}&stream_id=${stream_id}&year_of_pass=${year_of_pass}&lead_title_id=${lead_title_id}&status=P&search=${search}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetDraftLeadExcel = ({ page, limit }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-draft-leads?page=${page}&limit=${limit}`, header).then(response => response)
    .catch(err => err?.response);
};
export const postLeadExcel = (payload) => {
  const headers = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'Content-Type': 'multipart/form-data'
    }
  };

  return api.post('import-lead', payload, headers)
    .then(response => response)
    .catch(err => err?.response);
};
export const AssignLeads = (payload) => {
  const headers = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    }
  };
  return api.post('assign-lead', payload, headers)
    .then(response => response)
    .catch(err => err?.response);
}

export const AssignTags = (payload) => {
  const headers = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    }
  };
  return api.post('update-lead-tag', payload, headers)
    .then(response => response)
    .catch(err => err?.response);
}
export const AssignBatchToTeamMember = (payload) => {
  const headers = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    }
  };
  return api.post('assign-batch-counsellor', payload, headers)
    .then(response => response)
    .catch(err => err?.response);
}
export const publishLeads = (payload) => {
  const headers = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    }
  };

  return api.post('publish-lead', payload, headers)
    .then(response => response)
    .catch(err => err?.response);
};
export const DeleteExcelData = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`delete-lead`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const getLeadDetails = ({ leadId }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/get-lead/${leadId}`, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteAllLead = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`delete-lead-details`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetStatusListNots = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-note-master`, header).then(response => response)
    .catch(err => err?.response);
};
export const postPaymentExcel = (payload) => {
  const headers = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      'Content-Type': 'multipart/form-data'
    }
  };

  return api.post('admission-payment-import', payload, headers)
    .then(response => response)
    .catch(err => err?.response);
};
export const GetVerifyPaymentList = ({ page, limit, paymentType }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-admission-payments?page=${page}&limit=${limit}&status=${paymentType}`, header).then(response => response)
    .catch(err => err?.response);
};

export const GetAttandanceList = (limit, page, batch_id = "", admission_id = "",) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-all-batch-attendences?limit=${limit}&page=${page}&batch_id=${batch_id}&admission_id=${admission_id}`, header).then(response => response)
    .catch(err => err?.response);
};
export const AddAttendance = (payload) => {
  const headers = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    }
  };

  return api.post('add-batch-attendence', payload, headers)
    .then(response => response)
    .catch(err => err?.response);
};
export const CampusReadyStudent = (payload) => {
  const headers = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    }
  };

  return api.post('update-campus-certificate', payload, headers)
    .then(response => response)
    .catch(err => err?.response);
};
export const CampusNotReadyStudent = (payload) => {
  const headers = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    }
  };

  return api.post('update-not-ready-campus-certificate', payload, headers)
    .then(response => response)
    .catch(err => err?.response);
};
export const GetCampusReadyList = ({ batch_id, page, limit, type, searchTerm, batch_status = "" }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/get-campus-certificate?batch_id=${batch_id}&type=${type}&admission_id&college_id&course_id&stream_id&semester_id&searchTerm=${searchTerm}&batch_status=${batch_status}&startDate&endDate&page=${page}&limit=${limit}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetBatchListForCampusready = (type = "", batchStatus = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-all-batches?type=${type}&batch_status=${batchStatus}`, header).then(response => response)
    .catch(err => err?.response);
};

export const UpdateCv = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('update-student-cv', payload, header).then(response => response)
    .catch(err => err?.response);
};

export const GetCertificateTitleList = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-certificate-masters`, header).then(response => response)
    .catch(err => err?.response);
};

export const GetAdmissionNoteList = ({ recordType }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-note-types?type_of_record=${recordType}`, header).then(response => response)
    .catch(err => err?.response);
};

export const UploadMultipleCertificate = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('upload-multiple-certificates', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const UploadImageStudent = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('update-student-image', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const GetSalesChartData = ({ userId, startDate = "", endDate = "" }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/dashboard-college-wise-admission?user_id=${userId}&form_date=${startDate}&to_date=${endDate}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetCollegeChartData = ({ collegeId = "", startDate = "", endDate = "" }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/dashboard-month-wise-admission?college_id=${collegeId}&form_date=${startDate}&to_date=${endDate}`, header).then(response => response)
    .catch(err => err?.response);
};

export const GetAllFollowUpCollege = ({ startDate, endDate, page, limit, for_me_only, follow_up_user_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/college-next-follow_ups?startDate=${startDate}&endDate=${endDate}&limit=${limit}&page=${page}&for_me_only=${for_me_only}&follow_up_user_id=${follow_up_user_id}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAllFollowUpCollegeName = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/college-next-follow_up-users`, header).then(response => response)
    .catch(err => err?.response);
};
export const StudentSearchAdmission = (searchTerm) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`single-admission-search?searchTerm=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAllFollowUpStudent = ({ startDate, endDate, page, limit, for_me_only, follow_up_user_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/admission-next-follow_ups?startDate=${startDate}&endDate=${endDate}&limit=${limit}&page=${page}&for_me_only=${for_me_only}&follow_up_user_id=${follow_up_user_id}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAllFollowUpStudentName = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/admission-next-follow_up-users`, header).then(response => response)
    .catch(err => err?.response);
};

export const GetSavedSearch = (searchTerm = "") => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-save-searches?search=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
export const SaveSearchData = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`add-save-search`, payload, header).then(response => response)
    .catch(err => err?.response);
};

export const GetProjectList = (limit, page) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/project-list?limit=${limit}&page=${page}`, header).then(response => response)
    .catch(err => err?.response);
};
export const CreateProject = (payload) => {
  const header = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      "Content-Type": "multipart/form-data"
    }
  }
  return api.post(`create-project`, payload, header).then(response => response).catch(err => err?.response);
};
export const UpdateProjectData = (payload, projectId) => {
  const header = {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      "Content-Type": "multipart/form-data"
    }
  }
  return api.post(`update-project/${projectId}`, payload, header).then(response => response).catch(err => err?.response);
};
export const DeleteProject = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`/delete-project/${payload}`, {}, header).then(response => response)
    .catch(err => err?.response);
}
export const getProjectdataById = ({ projectId }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`project/${projectId}`, header).then(response => response)
    .catch(err => err?.response);
};

export const GetMilestonesData = ({ admission_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-project-milestone/${admission_id}`, header).then(response => response)
    .catch(err => err?.response);
};

export const CreateMilestoneData = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`add-project-milestone`, payload, header).then(response => response)
    .catch(err => err?.response);
};

export const GlobalMilestonesData = ({ searchTerm, page, limit, project_id, startDate, endDate }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`schedule-milestone?limit=${limit}&page=${page}&project_id=${project_id}&startDate=${startDate}&endDate=${endDate}&searchTerm=${searchTerm}`, header).then(response => response)
    .catch(err => err?.response);
};
///////////////////////////////////////////////// system alocation \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\


export const GetSystemAlocationAll = ({ admission_id }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-system-allocations`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetSystemAlocationData = (id) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-system-allocation/${id}`, header).then(response => response)
    .catch(err => err?.response);
};

export const CreateSystemAlocationData = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`add-system-allocation`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteSystemAlocationData = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`/delete-system-allocation/${payload}`, {}, header).then(response => response)
    .catch(err => err?.response);
}
export const EditSystemAlocationData = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`update-system-allocation/${payload.id}`, payload, header).then(response => response)
    .catch(err => err?.response);
};