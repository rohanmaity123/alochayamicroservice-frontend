import api from '../services/Axios';
import Cookie from '../utils/Cookie';

export const loginApi = (payload) => {
  return api.post('admin/login', payload).then(response => response)
    .catch(err => err?.response);
};

export const login = (payload) => {
  return api.post('auth/signin', payload).then(response => response)
    .catch(err => err);
};

export const loginForGoogle = (payload) => {
  return api.post('google/login', payload).then(response => response)
    .catch(err => err);
};

export const register = (payload) => {
  return api.post('auth/register', payload).then(response => response)
    .catch(err => err);
};

export const GoogleRegister = (payload) => {
  return api.post('google/register', payload).then(response => response)
    .catch(err => err);
};

//For Email
export const VerifyOtp = (payload) => {
  return api.post('verify/email', payload).then(response => response)
    .catch(err => err);
};
//For Email
export const ResendOtp = (payload) => {
  return api.post('resend/otp', payload).then(response => response)
    .catch(err => err);
};

//For Resetc pass
export const VerifyOtpForReset = (payload) => {
  return api.post('controller/user/otp-verification', payload).then(response => response)
    .catch(err => err);
};

//For Reset pass
export const ResendOtpForReset = (payload) => {
  return api.post('resend/password/otp', payload).then(response => response)
    .catch(err => err);
};

export const ResetPassWord = (payload) => {
  return api.post('reset-forget-password', payload).then(response => response)
    .catch(err => err?.response);
};

export const ForgetPassword = (payload) => {
  return api.post('send-reset-mail', payload).then(response => response)
    .catch(err => err?.response);
};

// -------------------------------------------------User Information------------------------------------------
export const ME = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get('/admin/profile', header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------ Add Admin ----------------------------------------------------
export const addAdmin = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-admin', payload, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------- get admin list ------------------------------------------------
export const GetAdminList = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get('admin-list', header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------------ Add Staf ----------------------------------------------------
export const addStaf = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('add-staff', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const EditStafHandler = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('edit-staff', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteStaf = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('delete-staff', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const ChangeStatusStaf = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('change-status', payload, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------- get staf list ------------------------------------------------
export const GetStafList = ({ searchTerm, page, limit }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`staff-list?searchTerm=${searchTerm}&page=${page}&limit=${limit}`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetStafListNew = ({ searchTerm, page, limit, status = "", user_type = "", tag_id = "" }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`staff-list-new?searchTerm=${searchTerm}&page=${page}&limit=${limit}&status=${status}&user_type=${user_type}&tag_id=${tag_id}`, header).then(response => response)
    .catch(err => err?.response);
};
// ------------------------------------------------- get tag list ------------------------------------------------
export const GetTagList = ({ searchTerm, page, limit }) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-lead-tags?searchTerm=${searchTerm}&page=${page}&limit=${limit}`, header).then(response => response)
    .catch(err => err?.response);
};
// -------------------------------------------------Account Tab------------------------------------------
//Create Account
export const CreateNewAccount = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('auth/signup', payload, header).then(response => response)
    .catch(err => err);
};

//Get Account
export const FetchAccountDetails = (id) => {
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}` }
  }
  return api.get('controller/user/' + id, header).then(response => response)
    .catch(err => err);
};

//Update Admin Account
export const UpdateAdminAccount = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}` }
  }
  return api.put('controller/user/admin/update/' + payload.id, payload, header).then(response => response)
    .catch(err => err);
};

//Update User Account
export const UpdateUserAccount = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post('edit-profile', payload, header).then(response => response)
    .catch(err => err?.response);
};

//Delete Account
export const DeleteAnyAccount = (id) => {
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}` }
  }
  return api.delete('controller/user/delete/' + id, header).then(response => response)
    .catch(err => err);
};

//Status Change Account
export const ChangeStatusAccount = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}` }
  }
  return api.post('controller/user/changeAccountStatus', payload, header).then(response => response)
    .catch(err => err);
};


//Search Admin list
export const AllSearchAccountList = (term, page) => {
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}` }
  }
  return api.get(`controller/user/searchAdminList?searchKey=${term}&limit=10&page=${page}`, header).then(response => response)
    .catch(err => err);
};

//Search user list
export const AllUserSearchAccountList = (term, page) => {
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}` }
  }
  return api.get(`controller/user/searchUserList?searchKey=${term}&limit=10&page=${page}`, header).then(response => response)
    .catch(err => err);
};

//Update Super admin
export const GetTypeOfUserList = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}` }
  }
  return api.get(`controller/userType/getAll`).then(response => response)
    .catch(err => err);
};

//Update Super admin
export const UpdateAccountForSuperAdmin = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}` }
  }
  return api.put(`controller/user/superadmin/update`, payload, header).then(response => response)
    .catch(err => err);
};

//Update admin
export const UpdateAccountForAdmin = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}` }
  }
  return api.put(`controller/user/admin/update`, payload, header).then(response => response)
    .catch(err => err);
};


//Update user Account
export const UpdateAccountForUser = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}` }
  }
  return api.put(`controller/user/update`, payload, header).then(response => response)
    .catch(err => err);
};

//Update user Password
export const ChangePasswords = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`reset-password`, payload, header).then(response => response)
    .catch(err => err?.response);
};
//Update user Password
export const ChangePasswordsStaff = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`update-user-password`, payload, header).then(response => response)
    .catch(err => err?.response);
};
//For Resetc pass
export const TwoFactorsAuthApi = (payload) => {
  return api.post('auth/admin/verify-otp', payload).then(response => response)
    .catch(err => err);
};

export const UploadProfilePicture = (file) => {
  const formData = new FormData();
  formData.append('profilePicture', file);
  const header = {
    headers: { 'Authorization': `Bearer ${Cookie.getCookie('_tokenAuth')}`, 'Content-Type': 'multipart/form-data' }
  }
  return api.post(`controller/files/upload-profile-picture`, formData, header).then(response => response)
}

export const getRoles = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-roles`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAllPermission = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`get-permission-modules`, header).then(response => response)
    .catch(err => err?.response);
};
export const GetAdmissionCount = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post(`/refresh-lead-title-admission-count`, payload, header).then(response => response)
    .catch(err => err?.response);
};
export const RefreshVerifyPayment = () => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.get(`/refresh-admission-payment`, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteCv = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('remove-student-cv', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const DeleteImage = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('remove-student-image', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const RemoveCertificate = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('remove-certificate', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const CompleteSession = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('complete-campus-certificate-id', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const CompletePrint = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('mark-as-id-card-received', payload, header).then(response => response)
    .catch(err => err?.response);
};
export const VerifyIdCard = (payload) => {
  const header = {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  }
  return api.post('verify-id-card-certificate', payload, header).then(response => response)
    .catch(err => err?.response);
};