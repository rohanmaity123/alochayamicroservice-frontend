import React, { Suspense, lazy } from "react";
import { Routes, Navigate, Route, useLocation } from "react-router-dom";

import SiteLayout from "./layouts/SiteLayout";
import MainLayout from "./layouts/MainLayout";
// import HomeLayout from './layouts/HomeLayout';

import GuestGuard from "./guards/GuestGuard";
import UserGuard from "./guards/UserGuard";
import LoadingScreen from "./components/LoadingScreen";
import Login from "./views/auth/Login";
import Register from "./views/auth/Register";
import Dashboard from "./views/user/Dashboard/Dashboard";
import AllAccount from "./views/user/AllAccount/AllAccount";
import Page404 from "./views/errors/Page404";
import VerifyAccountPassword from "./views/auth/ForgetPass/VerifyAccountPassword";
import ForgetPass from "./views/auth/ForgetPass";
import EditProfile from "./views/user/EditProfile/EditProfile";
import ChangePassword from "./views/user/ChangePasssword/ChangePasssword";
import Help from "./views/user/Help/help";
import LoginWithOtp from "./views/auth/Login/LoginWithOtp";
import AddAdmin from "./views/user/Add-Admin";
import AddStaf from "./views/user/Staf/AddStaf";
import StafList from "./views/user/Staf/StafList";
import AddCollege from "./views/user/College/AddCollege";
import CollegeList from "./views/user/College/CollegeList";
import EditCollege from "./views/user/College/EditCollege";
import AddStream from "./views/user/Stream/AddStream";
import EditStream from "./views/user/Stream/EditStream";
import StreamList from "./views/user/Stream/StreamList";
import AddSemester from "./views/user/Semester/AddSemester";
import EditSemester from "./views/user/Semester/EditSemester";
import SemesterList from "./views/user/Semester/SemesterList";
import AddCourse from "./views/user/Course/AddCourse";
import EditCourse from "./views/user/Course/EditCourse";
import CourseList from "./views/user/Course/CourseList";
import AdmissionForm from "./views/user/AdmissionForm";
import Form2 from "./views/user/form2";
import AdmissionList from "./views/user/AdmissionForm/AdmissionList";
import EditAdmissionForm from "./views/user/AdmissionForm/EditAdmissionform";
import EditStaf from "./views/user/Staf/EdirStaf";
import PreviewAdmission from "./views/user/AdmissionForm/PreviewAdmission";
import PaymentList from "./views/user/AdmissionForm/PaymentList";
import ResetPassword from "./views/auth/ForgetPass/VerifyAccountPassword";
// import Home from './views/Home';
import Report from "./views/user/Report";
import AddBatchId from "./views/user/BatchId/AddBatchId";
import EditBatchId from "./views/user/BatchId/EditBatchId";
import BatchIdList from "./views/user/BatchId/BatchIdList";
import BatchAssign from "./views/user/BatchAssign/BatchAssign";
import SingleBatch from "./views/user/BatchAssign/SingaleBatch";
import TrackTrasaction from "./views/user/AdmissionForm/TrackTransaction";
import Downloads from "./views/user/AdmissionForm/Downloads";
import UpcomingScheduled from "./views/user/AdmissionForm/UpcomingScheduled";
import ImportReport from "./views/user/Report/importReport";

import AddB2b from "./views/user/B2b/AddB2b";
import B2bList from "./views/user/B2b/B2bList";
import RefarList from "./views/user/Refarral/RefList";
import UpdateB2b from "./views/user/B2b/UpdateB2b";
import DetailsB2b from "./views/user/B2b/DetailsB2b";
import SeminarList from "./views/user/form2/SeminarList";
import EditSeminarForm from "./views/user/form2/EditForm";
import LeadListing from "./views/user/Lead/LeadList";
import ImportLeads from "./views/user/Lead/ImportLeads";
import LeadDetails from "./views/user/Lead/LeadDetails";
import FollowUpList from "./views/user/Lead/FollowUpLeads";
import VerifyPayment from "./views/user/Verify-Payment/VerifyPayment";
import ChangePasswordStaff from "./views/user/Staf/ChangePassswordStaff";
import TakeAttendance from "./views/user/TaleAttendance/TakeAttendance";
import CampusReady from "./views/user/CampusReady/CampusReady";
import CertificateReady from "./views/user/CertificateReady/CertificateReady";
import IdCardReady from "./views/user/IdCardReady/IdCardReady";
import CollegeDashboard from "./views/user/CollegeDashboard/CollegeDashboard";
import CollegeDetails from "./views/user/CollegeDashboard/CollegeDetails";
import SalesDashboard from "./views/user/SalesDashboard";
import FollowUpCollegeList from "./views/user/CollegeDashboard/FollowUpCollege";
import StudentSearch from "./views/user/AdmissionForm/StudentSearch";
import StudentsFollowUpList from "./views/user/AdmissionForm/StudentsFollowUp";
import SaveSearch from "./views/user/SalesDashboard/SaveSearch";
import AddAsseteType from "./views/user/AsseteType/AddAsseteType";
import EditAsseteType from "./views/user/AsseteType/EditAsseteType";
import AsseteTypeList from "./views/user/AsseteType/AsseteTypeList";
import AddLeaveType from "./views/user/LeaveType/AddLeaveType";
import EditLeaveType from "./views/user/LeaveType/EditLeaveType";
import LeaveTypeList from "./views/user/LeaveType/LeaveTypeList";
import AddNoteType from "./views/user/NoteType/AddNoteType";
import EditNoteType from "./views/user/NoteType/EditNoteType";
import NoteTypeList from "./views/user/NoteType/NoteTypeList";
import SingleBatchOthers from "./views/user/BatchAssign/SingaleBatchOthers";
import AddProject from "./views/user/Project";
import ProjectList from "./views/user/Project/ProjectList";
import ProjectDetails from "./views/user/Project/ProjectDetails";
import SystemAllocationList from "./views/user/SystemAllocation/SystemAllocationList";
import InventoryLists from "./views/user/Inventory/InventoryLists";
import AddSystemAllocation from "./views/user/SystemAllocation/AddSystemAllocation";
import AddInventory from "./views/user/Inventory/AddInventory";
import RemoveInventory from "./views/user/Inventory/RemoveInventory";
import ListOfexpenses from "./views/user/Accounting/ListOfexpenses";
import AddExpenses from "./views/user/Accounting/AddExpenses";
import ReleasingList from "./views/user/Releasing/ReleasingList";
import ShowTransaction from "./views/user/Inventory/ShowTransaction";
import AddUserType from "./views/user/UserType/AddUserType";
import EditUserType from "./views/user/UserType/EditUserType";
import UserTypeList from "./views/user/UserType/UserTypeList";
import UpdateProject from "./views/user/Project/UpdateProject";
import TeamMemberList from "./views/user/Staf/TeamMemberList";
import AddTagType from "./views/user/TagType/AddTagType";
import EditTagType from "./views/user/TagType/EditTagType";
import TagTypeList from "./views/user/TagType/TagTypeList";
import AddExpenseType from "./views/user/ExpenseType/AddExpenseType";
import EditExpenseType from "./views/user/ExpenseType/EditExpenseType";
import ExpenseTypeList from "./views/user/ExpenseType/ExpenseTypeList";
import ExpenseCategoryList from "./views/user/ExpenseCategory/ExpenseCategoryList";
import EditExpenseCategory from "./views/user/ExpenseCategory/EditExpenseCategory";
import AddExpenseCategory from "./views/user/ExpenseCategory/AddExpenseCategory";
import GlobalMilestoneList from "./views/user/GlobalMilestone/GlobalMileStoneList";
import { Edit } from "@mui/icons-material";
import EditSystemAllocation from "./views/user/SystemAllocation/EditSystemAllocation";

export const renderRoutes = (routes = []) => {
  const location = useLocation();

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {routes.map((route, i) => {
          // const Guard = route.guard || Fragment;
          // const Layout = route.layout || Fragment;
          // const Component = route.component;
          let UNAUTH_ROUTE = [
            "/",
            "/login",
            "/register",
            "/forget-pass",
            "/login-with-otp",
            "/otp-verification",
            "/reset-pass",
          ];
          let AUTH_ROUTE = [
            "/user/dashboard",
            "/user/system-allocation",
            "/user/add-system-allocation",
            "/user/inventory",
            "/user/add-inventory",
            "/user/remove-inventory",
            "/user/accounting",
            "/user/add-expenses",
            "/user/show-transaction",
            "/user/releasing",
            "/user/all-accounts",
            "/user/edit-profile",
            "/user/add-admin",
            "/user/change-password",
            "/user/help",
            "/user",
            "/user/add-staf",
            "/user/all-staf",
            "/user/edit-staf",
            "/user/add-college",
            "/user/all-college",
            "/user/edit-college",
            "/user/add-stream",
            "/user/all-stream",
            "/user/edit-stream",
            "/user/add-semester",
            "/user/all-semester",
            "/user/edit-semester",
            "/user/add-course",
            "/user/all-course",
            "/user/edit-course",
            "/user/admission",
            "/user/alladmission-list",
            "/user/editadmission-list",
            "/user/preview-admission",
            "/user/payment-list",
            "/report",
            "/user/add-batch",
            "/user/allBatch-list",
            "/user/add-b2b",
            "/user/update-b2b",
            "/user/b2b-details",
            "/user/b2bList",
            "/user/edit-batchs",
            "/user/batches",
            "/user/track-transaction",
            "/user/upcoming-payment",
            "/user/single-batch",
            "/user/take-attendance",
            "/user/download-report",
            "/user/import-report",
            "/storage",
            "/user/ref",
            "/user/seminar-add",
            "/user/seminar-list",
            "/user/edit-seminar",
            "/user/leads",
            "/user/import-leads",
            "/user/lead-details",
            "/user/followup-list",
            "/user/verify-payment",
            "/user/staff-password-change",
            "/user/campus-ready",
            "/user/certificate-ready",
            "/user/id-card-ready",
            "/user/colleges-dashboard",
            "/user/colleges-details",
            "/user/sales-dashboard",
            "/user/followup-collegeslist",
            "/user/student-search",
            "/user/students-followup",
            "/user/save-search",
            "/user/add-assete-type",
            "/user/edit-assete-type",
            "/user/all-asseteType",
            "/user/add-leave-type",
            "/user/edit-leave-type",
            "/user/all-leaveType",
            "/user/add-note-type",
            "/user/edit-note-type",
            "/user/all-noteType",
            "/user/batch-details",
            "/user/all-project",
            "/user/update-project",
            "/user/project-list",
            "/user/project-details",
            "/user/add-user-type",
            "/user/edit-user-type",
            "/user/all-userType",
            "/user/team-member-list",
            "/user/add-tag-type",
            "/user/edit-tag-type",
            "/user/all-tagType",
            "/user/all-ExpenseType",
            "/user/edit-expense-type",
            "/user/add-expense-type",
            "/user/all-ExpenseCategory",
            "/user/edit-expense-category",
            "/user/add-expense-category",
            "/user/milestone-list",
            "/user/edit-system-allocation",
          ];
          // console.log(location, route.path)
          return (
            // location.pathname === "/"
            // || location.pathname === "/login"
            // || location.pathname === "/register"
            // || location.pathname === "/forget-pass"
            // || location.pathname === "/otp-verification"
            UNAUTH_ROUTE.includes(location.pathname) ? (
              <Route
                key={i}
                path={location.pathname}
                // exact={route.exact}
                exact={true}
                element={
                  <GuestGuard>
                    <SiteLayout>
                      {
                        // location.pathname === "/") ? <LandingPage />
                        location.pathname === "/" ? (
                          <Navigate to="/login" />
                        ) : location.pathname === "/login" ? (
                          <Login />
                        ) : location.pathname === "/register" ? (
                          <Register />
                        ) : location.pathname === "/forget-pass" ? (
                          <ForgetPass />
                        ) : location.pathname === "/reset-pass" ? (
                          <ResetPassword />
                        ) : location.pathname === "/login-with-otp" ? (
                          <LoginWithOtp />
                        ) : location.pathname === "/otp-verification" ? (
                          <VerifyAccountPassword />
                        ) : (
                          ""
                        )
                      }
                    </SiteLayout>
                  </GuestGuard>
                }
              />
            ) : //   : (location.pathname.includes("/user/dashboard")
              //   || location.pathname.includes("/user")
              // )
              AUTH_ROUTE.includes(location.pathname) ? (
                <Route
                  key={i}
                  path={location.pathname}
                  // exact={route.exact}
                  exact={true}
                  element={
                    <UserGuard>
                      <MainLayout>
                        {location.pathname.includes("/user/dashboard") ? (
                          <Dashboard />
                        ) : location.pathname.includes("/user/all-project") ? (
                          <AddProject />
                        ) : location.pathname.includes("/user/update-project") ? (
                          <UpdateProject />
                        ) : location.pathname.includes("/user/project-list") ? (
                          <ProjectList />
                        ) : location.pathname.includes("/user/project-details") ? (
                          <ProjectDetails />
                        ) : location.pathname.includes("/user/all-accounts") ? (
                          <AllAccount />
                        ) : location.pathname.includes("/user/accounting") ? (
                          <ListOfexpenses />
                        ) : location.pathname.includes("/user/add-expenses") ? (
                          <AddExpenses />
                        ) : location.pathname.includes("/user/releasing") ? (
                          <ReleasingList />
                        ) : location.pathname.includes("/user/edit-profile") ? (
                          <EditProfile />
                        ) : location.pathname.includes("/user/add-admin") ? (
                          <AddAdmin />
                        ) : location.pathname.includes("/user/add-staf") ? (
                          <AddStaf />
                        ) : location.pathname.includes("/user/edit-staf") ? (
                          <EditStaf />
                        ) : location.pathname.includes("/user/all-staf") ? (
                          <StafList />
                        ) : location.pathname.includes("/user/team-member-list") ? (
                          <TeamMemberList />
                        ) : location.pathname.includes(
                          "/user/system-allocation"
                        ) ? (
                          <SystemAllocationList />
                        ) : location.pathname.includes(
                          "/user/add-system-allocation"
                        ) ? (
                          <AddSystemAllocation />
                        ) : location.pathname.includes(
                          "/user/edit-system-allocation"
                        ) ? (
                          <EditSystemAllocation />
                        ) : location.pathname.includes("/user/inventory") ? (
                          <InventoryLists />
                        ) : location.pathname.includes("/user/add-inventory") ? (
                          <AddInventory />
                        ) : location.pathname.includes("/user/remove-inventory") ? (
                          <RemoveInventory />
                        ) : location.pathname.includes("/user/show-transaction") ? (
                          <ShowTransaction />
                        ) : location.pathname.includes("/user/add-college") ? (
                          <AddCollege />
                        ) : location.pathname.includes("/user/edit-college") ? (
                          <EditCollege />
                        ) : location.pathname.includes("/user/all-college") ? (
                          <CollegeList />
                        ) : location.pathname.includes("/user/add-stream") ? (
                          <AddStream />
                        ) : location.pathname.includes("/user/edit-stream") ? (
                          <EditStream />
                        ) : location.pathname.includes("/user/all-stream") ? (
                          <StreamList />
                        ) : location.pathname.includes("/user/add-assete-type") ? (
                          <AddAsseteType />
                        ) : location.pathname.includes("/user/edit-assete-type") ? (
                          <EditAsseteType />
                        ) : location.pathname.includes("/user/all-asseteType") ? (
                          <AsseteTypeList />
                        ) : location.pathname.includes("/user/add-note-type") ? (
                          <AddNoteType />
                        ) : location.pathname.includes("/user/edit-note-type") ? (
                          <EditNoteType />
                        ) : location.pathname.includes("/user/all-noteType") ? (
                          <NoteTypeList />
                        ) : location.pathname.includes("/user/add-user-type") ? (
                          <AddUserType />
                        ) : location.pathname.includes("/user/edit-user-type") ? (
                          <EditUserType />
                        ) : location.pathname.includes("/user/all-userType") ? (
                          <UserTypeList />
                        )
                          : location.pathname.includes("/user/add-tag-type") ? (
                            <AddTagType />
                          ) : location.pathname.includes("/user/edit-tag-type") ? (
                            <EditTagType />
                          ) : location.pathname.includes("/user/all-tagType") ? (
                            <TagTypeList />
                          ) : location.pathname.includes("/user/add-expense-type") ? (
                            <AddExpenseType />
                          ) : location.pathname.includes("/user/edit-expense-type") ? (
                            <EditExpenseType />
                          ) : location.pathname.includes("/user/all-ExpenseType") ? (
                            <ExpenseTypeList />
                          ) : location.pathname.includes("/user/add-expense-category") ? (
                            <AddExpenseCategory />
                          ) : location.pathname.includes("/user/edit-expense-category") ? (
                            <EditExpenseCategory />
                          ) : location.pathname.includes("/user/all-ExpenseCategory") ? (
                            <ExpenseCategoryList />
                          ) : location.pathname.includes("/user/add-leave-type") ? (
                            <AddLeaveType />
                          ) : location.pathname.includes("/user/edit-leave-type") ? (
                            <EditLeaveType />
                          ) : location.pathname.includes("/user/all-leaveType") ? (
                            <LeaveTypeList />
                          ) : location.pathname.includes("/user/add-semester") ? (
                            <AddSemester />
                          ) : location.pathname.includes("/user/edit-semester") ? (
                            <EditSemester />
                          ) : location.pathname.includes("/user/all-semester") ? (
                            <SemesterList />
                          ) : location.pathname.includes("/user/add-course") ? (
                            <AddCourse />
                          ) : location.pathname.includes("/user/edit-course") ? (
                            <EditCourse />
                          ) : location.pathname.includes("/user/all-course") ? (
                            <CourseList />
                          ) : location.pathname.includes("/user/change-password") ? (
                            <ChangePassword />
                          ) : location.pathname.includes(
                            "/user/staff-password-change"
                          ) ? (
                            <ChangePasswordStaff />
                          ) : location.pathname.includes("/user/admission") ? (
                            <AdmissionForm />
                          ) : location.pathname.includes("/user/seminar-add") ? (
                            <Form2 />
                          ) : location.pathname.includes("/user/edit-seminar") ? (
                            <EditSeminarForm />
                          ) : location.pathname.includes("/user/seminar-list") ? (
                            <SeminarList />
                          ) : location.pathname.includes(
                            "/user/editadmission-list"
                          ) ? (
                            <EditAdmissionForm />
                          ) : location.pathname.includes(
                            "/user/alladmission-list"
                          ) ? (
                            <AdmissionList />
                          ) : location.pathname.includes("/user/payment-list") ? (
                            <PaymentList />
                          ) : location.pathname.includes(
                            "/user/preview-admission"
                          ) ? (
                            <PreviewAdmission />
                          ) : location.pathname.includes("/user/help") ? (
                            <Help />
                          ) : location.pathname.includes("/user/add-batch") ? (
                            <AddBatchId />
                          ) : location.pathname.includes("/user/allBatch-list") ? (
                            <BatchIdList />
                          ) : location.pathname.includes("/user/add-b2b") ? (
                            <AddB2b />
                          ) : location.pathname.includes("/user/update-b2b") ? (
                            <UpdateB2b />
                          ) : location.pathname.includes("/user/b2b-details") ? (
                            <DetailsB2b />
                          ) : location.pathname.includes("/user/b2bList") ? (
                            <B2bList />
                          ) : location.pathname.includes("/user/edit-batchs") ? (
                            <EditBatchId />
                          ) : location.pathname.includes("/report") ? (
                            <Report />
                          ) : location.pathname.includes("/user/batches") ? (
                            <BatchAssign />
                          ) : location.pathname.includes("/user/single-batch") ? (
                            <SingleBatch />
                          ) : location.pathname.includes("/user/batch-details") ? (
                            <SingleBatchOthers />
                          ) : location.pathname.includes("/user/take-attendance") ? (
                            <TakeAttendance />
                          ) : location.pathname.includes(
                            "/user/track-transaction"
                          ) ? (
                            <TrackTrasaction />
                          ) : location.pathname.includes("/user/upcoming-payment") ? (
                            <UpcomingScheduled />
                          ) : location.pathname.includes("/user/download-report") ? (
                            <Downloads />
                          ) : location.pathname.includes("/user/import-report") ? (
                            <ImportReport />
                          ) : location.pathname.includes("/user/ref") ? (
                            <RefarList />
                          ) : location.pathname.includes("/storage") ? (
                            <Navigate to="/storage/*" />
                          ) : location.pathname.includes("/user/leads") ? (
                            <LeadListing />
                          ) : location.pathname.includes("/user/import-leads") ? (
                            <ImportLeads />
                          ) : location.pathname.includes("/user/lead-details") ? (
                            <LeadDetails />
                          ) : location.pathname.includes("/user/followup-list") ? (
                            <FollowUpList />
                          ) : location.pathname.includes("/user/campus-ready") ? (
                            <CampusReady />
                          ) : location.pathname.includes(
                            "/user/certificate-ready"
                          ) ? (
                            <CertificateReady />
                          ) : location.pathname.includes("/user/id-card-ready") ? (
                            <IdCardReady />
                          ) : location.pathname.includes("/user/verify-payment") ? (
                            <VerifyPayment />
                          ) : location.pathname.includes("/user/milestone-list") ? (
                            <GlobalMilestoneList />
                          ) : location.pathname.includes(
                            "/user/colleges-dashboard"
                          ) ? (
                            <CollegeDashboard />
                          ) : location.pathname.includes("/user/colleges-details") ? (
                            <CollegeDetails />
                          ) : location.pathname.includes(
                            "/user/followup-collegeslist"
                          ) ? (
                            <FollowUpCollegeList />
                          ) : location.pathname.includes("/user/sales-dashboard") ? (
                            <SalesDashboard />
                          ) : location.pathname.includes("/user/student-search") ? (
                            <StudentSearch />
                          ) : location.pathname.includes(
                            "/user/students-followup"
                          ) ? (
                            <StudentsFollowUpList />
                          ) : location.pathname.includes("/user/save-search") ? (
                            <SaveSearch />
                          ) : location.pathname.includes("/user") ? (
                            <Navigate to="/user/dashboard" />
                          ) : (
                            <Navigate to="/404" />
                          )}
                      </MainLayout>
                    </UserGuard>
                  }
                />
              ) : (
                <Route
                  key={i}
                  path={location.pathname}
                  // exact={route.exact}
                  exact={true}
                  element={
                    <>
                      <>
                        <Navigate to="/404" />
                        <Page404 />
                      </>
                    </>
                  }
                />
              )
          );
        })}
      </Routes>
    </Suspense>)
};

const routes = [
  // anonymous routes
  {
    exact: true,
    path: "/404",
    component: lazy(() => import("./views/errors/Page404")),
  },
  {
    exact: true,
    layout: SiteLayout,
    guard: GuestGuard,
    path: "/",
  },
  {
    exact: true,
    layout: SiteLayout,
    guard: GuestGuard,
    path: "/login",
    // component: lazy(() => import('./views/auth/Login'))
  },
  {
    exact: true,
    layout: SiteLayout,
    guard: GuestGuard,
    path: "/register",
    // component: lazy(() => import('./views/auth/Register'))
  },
  {
    exact: true,
    layout: SiteLayout,
    guard: GuestGuard,
    path: "/otp-verification",
    // component: lazy(() => import('./views/auth/ForgetPass/VerifyAccountPassword'))
  },
  {
    exact: true,
    layout: SiteLayout,
    guard: GuestGuard,
    path: "/forget-pass",
    // component: lazy(() => import('./views/auth/ForgetPass'))
  },
  {
    exact: true,
    path: "/user",
    guard: UserGuard,
    layout: MainLayout,
    component: () => <Navigate to="/user/dashboard" />,
  },
  {
    exact: true,
    path: "/user/dashboard",
    guard: UserGuard,
    layout: MainLayout,
    // component: React.lazy(() => import('./views'))
  },
  {
    exact: true,
    path: "/user/all-accounts",
    guard: UserGuard,
    layout: MainLayout,
    // component: React.lazy(() => import('./views'))
  },
  {
    exact: true,
    path: "/storage/*",
    layout: MainLayout,
    //component: lazy(() => import('./user')) // Lazy load FileViewer component
  },
];

export default routes;
