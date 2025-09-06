import React, { useEffect, useReducer } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import LoadingScreen from "../../../components/LoadingScreen";
import ToastHot from "react-hot-toast";
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css
import Reducer from "../../../services/Reducer";
import { GetExportList } from "../../../actions/mainAction";
import moment from "moment";
import { Pagination, Stack } from "@mui/material";
import { DownloadOutlined } from "@mui/icons-material";

const initState = {
  searchTerm: "",
  SubscriptionsList: "",
  totalItem: "",
  TotalAmountOfBatch: "",
  TotalPendingOfBatch: "",
  TotalPaidOfBatch: "",
  loading: false,
  validate: false,
};

export default function Downloads() {
  const [state, dispatch] = useReducer(Reducer, initState);
  const [page, setPage] = React.useState(1);

  const handleChange = (event, value) => {
    setPage(value);
  };

  useEffect(() => {
    getFilterwithPaginationList();
  }, [page]);

  const getFilterwithPaginationList = async () => {
    dispatch({ type: "LOAD", payload: true });
    const response = await GetExportList(page, 10);
    if (response.status === 200) {
      if (response?.data) {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "SubscriptionsList", value: response.data.data },
        });
        dispatch({
          type: "SETDATA",
          payload: { name: "totalItem", value: response.data.total_count },
        });
      } else {
        dispatch({ type: "LOAD", payload: false });
        dispatch({
          type: "SETDATA",
          payload: { name: "SubscriptionsList", value: [] },
        });
        dispatch({ type: "SETDATA", payload: { name: "totalItem", value: 0 } });
      }
    } else {
      dispatch({ type: "LOAD", payload: false });
      ToastHot.error("Something went wrong");
    }
  };

  return (
    <>
      <Helmet>
        <title>Downloads Report</title>
      </Helmet>

      <div className="listingPages allAccountsPage">
        <div className="listingPagesHead">
          <div className="left">
            <h3>Download Reports</h3>
          </div>
        </div>
        <div className="listingMain">
          {state.loading && <LoadingScreen />}
          <div className="customTable allaccountsTable table-responsive scrollbox">
            <table className="table">
              <thead>
                <tr className="sticky">
                  <th className="sticky w80px" style={{ left: "0" }}>
                    Sl No
                  </th>
                  <th className="sticky w160px" style={{ left: "80px" }}>
                    Date
                  </th>
                  <th className="sticky w160px" style={{ left: "80px" }}>
                    File Name
                  </th>
                  <th>Requested by</th>
                  <th
                    className="sticky w160px"
                    style={{ left: "calc(80px + 160px)" }}
                  >
                    Download File
                  </th>
                </tr>
              </thead>
              <tbody>
                {state.SubscriptionsList &&
                  state.SubscriptionsList.length > 0 &&
                  state.SubscriptionsList.map((listing, index) => (
                    <tr>
                      <td
                        data-th="Sl No"
                        className="w80px sticky position-left-0 prewrap-text"
                      >
                        {index + 1}
                      </td>
                      <td
                        data-th="Date"
                        className="sticky w160px"
                        style={{ left: "80px" }}
                      >
                        {moment(listing?.created_at).format("DD-MM-YYYY")}
                      </td>
                      <td data-th="File Name" className="w320px">
                        {listing?.file_name.split("_")[0]}
                      </td>
                      <td data-th="Current paid" className="w320px">
                        {listing?.user?.first_name} {listing?.user?.last_name}
                      </td>
                      <td
                        data-th="Phone Number"
                        className="sticky w160px"
                        style={{ left: "calc(80px + 160px)" }}
                      >
                        <Link
                          className="link-with-icon"
                          to={
                            process.env.REACT_APP_FILE_PATH +
                            listing?.file
                          }
                          target="_blank"
                        >
                          {/* <div className="link-text">{listing?.file}</div> */}
                          <div className="icon">
                            <DownloadOutlined />
                          </div>
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {state.SubscriptionsList &&
              state.SubscriptionsList.length === 0 && (
                <div className="nodata-found-table">
                  <img src="https://img.freepik.com/premium-vector/no-data-found-empty-file-folder-concept-design-vector-illustration_620585-1698.jpg" />
                  <h3>no data is still added!</h3>
                </div>
              )}
          </div>

          {state.SubscriptionsList && state.SubscriptionsList.length > 0 && (
            <div className="tablePagination">
              <div className="left">
                <p>
                  Results {page !== 1 ? page * 10 - 9 : page} -{" "}
                  {state.totalItem > page * 10 ? page * 10 : state.totalItem} of{" "}
                  {state.totalItem}
                </p>
              </div>
              <div className="right">
                <div className="paginationNavigation">
                  <nav aria-label="Page navigation example">
                    <Stack spacing={2}>
                      <Pagination
                        count={
                          parseInt(state.totalItem % 10) === 0
                            ? parseInt(state.totalItem / 10)
                            : parseInt(state.totalItem / 10 + 1)
                        }
                        page={page}
                        onChange={handleChange}
                        variant="outlined"
                        color="primary"
                      />
                    </Stack>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
