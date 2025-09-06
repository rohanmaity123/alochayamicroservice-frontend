import React, { useEffect, useReducer } from "react";
import { Helmet } from "react-helmet";
import useAuth from "../../../hooks/useAuth";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import BeenhereOutlinedIcon from "@mui/icons-material/BeenhereOutlined";
import ReportGmailerrorredOutlinedIcon from "@mui/icons-material/ReportGmailerrorredOutlined";
import Reducer from "../../../services/Reducer";
import { GetDashboardDetails } from "../../../actions/mainAction";
import { Link } from "react-router-dom";

const initState = {
  noNote: "",
  lastNoteStatusCNR: "",
  lastNoteStatusASP: "",
  lastNoteStatusOTHERS: "",
  loading: false,
  validate: false,
};
export default function Dashboard() {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(Reducer, initState);

  // const getDashboardData = async () => {
  //   const response = await GetDashboardDetails();
  //   if (response && response.data) {
  //     // setIsError(true)
  //     if (response.data.status === 200) {
  //       dispatch({
  //         type: "SETDATA",
  //         payload: {
  //           name: "noNote",
  //           value: response.data.data?.notHaveNote,
  //         },
  //       });
  //       dispatch({
  //         type: "SETDATA",
  //         payload: {
  //           name: "lastNoteStatusCNR",
  //           value: response.data.data?.lastNoteStatusCNR,
  //         },
  //       });
  //       dispatch({
  //         type: "SETDATA",
  //         payload: {
  //           name: "lastNoteStatusASP",
  //           value: response.data.data?.lastNoteStatusASP,
  //         },
  //       });
  //       dispatch({
  //         type: "SETDATA",
  //         payload: {
  //           name: "lastNoteStatusOTHERS",
  //           value: response.data.data?.lastNoteStatusOTHERS,
  //         },
  //       });
  //     }
  //   } else {
  //     console.log("error");
  //   }
  // };

  // useEffect(() => {
  //   getDashboardData();
  // }, []);
  return (
    <>
      <Helmet>
        <title> Dashboard</title>
      </Helmet>

      <div className="dashboard-main">
        {/* <div class="title"> */}
        {/* <div class="left">
						<h3>Dashboard</h3>
					</div> */}
        {/* <div className="admission_thumb_row">
          <div className="admission_thumb_col">
            <Link className="box" to="/user/alladmission-list?note=no_note">
              <div className="left_block">
                <p>Note not available</p>
                <h2>{state.noNote}</h2>
              </div>
              <div className="right_block">
                <div className="icon_block">
                  <DashboardOutlinedIcon />
                </div>
              </div>
            </Link>
          </div>
          {user?.role == "admin" || 
            (user?.roles?.Admission && (user?.roles?.Admission !== "data-operator" &&
            user?.roles?.Admission !== "admin-staff" &&
            user?.roles?.Admission !== "certificate-manager")) ? (
            <>
              <div className="admission_thumb_col">
                <Link className="box" to="/user/alladmission-list?note=CNR">
                  <div className="left_block">
                    <p>Last note status CNR</p>
                    <h2>{state.lastNoteStatusCNR}</h2>
                  </div>
                  <div className="right_block">
                    <div className="icon_block">
                      <PaidOutlinedIcon />
                    </div>
                  </div>
                </Link>
              </div>
              <div className="admission_thumb_col">
                <Link className="box" to="/user/alladmission-list?note=ASAP">
                  <div className="left_block">
                    <p>Last note status ASAP</p>
                    <h2>{state.lastNoteStatusASP}</h2>
                  </div>
                  <div className="right_block">
                    <div className="icon_block">
                      <BeenhereOutlinedIcon />
                    </div>
                  </div>
                </Link>
              </div>
            </>
          ) : null}
          {user?.role == "admin" || (user?.roles?.Admission && (user?.roles?.Admission == "admin" || user?.roles?.Admission == "admin-staff")) ? (
            <div className="admission_thumb_col">
              <Link className="box" to="/user/alladmission-list?note=OTHERS">
                <div className="left_block">
                  <p>Last note status others</p>
                  <h2>{state.lastNoteStatusOTHERS}</h2>
                </div>
                <div className="right_block">
                  <div className="icon_block">
                    <ReportGmailerrorredOutlinedIcon />
                  </div>
                </div>
              </Link>
            </div>
          ) : null}
        </div> */}
        {/* </div> */}
      </div>
    </>
  );
}
