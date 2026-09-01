import React, { useContext, useEffect, useRef, useState } from "react";
import { Context } from "../main";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FaFileMedical,
  FaCloudArrowUp,
  FaFileLines,
  FaFilePdf,
  FaFileImage,
  FaTriangleExclamation,
  FaClockRotateLeft,
  FaSpinner,
  FaWandMagicSparkles,
  FaXmark,
} from "react-icons/fa6";

const STATUS_CLASS = {
  Normal: "value-accepted",
  High: "value-rejected",
  Low: "value-pending",
  Unclear: "value-pending",
};

const formatDate = (isoString) => {
  const d = new Date(isoString);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${d.getFullYear()}`;
};

const ReportSummarizer = () => {
  const { isAuthenticated, authChecked } = useContext(Context);
  const hasShownLoginToast = useRef(false);

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    if (authChecked && !isAuthenticated && !hasShownLoginToast.current) {
      hasShownLoginToast.current = true;
      toast.error("Please login first to use the report summarizer!");
    }
  }, [authChecked, isAuthenticated]);

  useEffect(() => {
    if (!authChecked || !isAuthenticated) return;
    const fetchHistory = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/report-summarizer/my",
          { withCredentials: true }
        );
        setHistory(data.reportSummaries);
      } catch (error) {
        setHistory([]);
      } finally {
        setHistoryLoading(false);
      }
    };
    fetchHistory();
  }, [authChecked, isAuthenticated]);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) setFile(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("report", file);
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/report-summarizer/analyze",
        formData,
        { withCredentials: true, headers: { "Content-Type": "multipart/form-data" } }
      );
      setResult(data.reportSummary);
      setHistory((prev) => [data.reportSummary, ...prev]);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!authChecked) {
    return null;
  }
  if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }

  return (
    <section className="symptomChecker page">
      <div className="banner welcomeBanner aiWelcomeBanner">
        <div className="aiIconOrb">
          <FaFileMedical />
        </div>
        <div className="content">
          <p>AI Report Summarizer</p>
          <h5>Understand your medical reports instantly</h5>
          <p className="subtext">
            Upload a lab report, prescription, or discharge summary (PDF or
            photo), and we'll explain it in plain language and flag any
            values outside the normal range.
          </p>
        </div>
      </div>

      <div className="banner symptomCheckerForm">
        <div className="symptomCheckerFormHeader">
          <FaCloudArrowUp />
          <h5>Upload your report</h5>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="reportDropZone">
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              hidden
            />
            {file ? (
              <div className="reportFileChip">
                {file.type === "application/pdf" ? (
                  <FaFilePdf />
                ) : (
                  <FaFileImage />
                )}
                <span>{file.name}</span>
                <button
                  type="button"
                  className="reportFileRemove"
                  onClick={(e) => {
                    e.preventDefault();
                    setFile(null);
                  }}
                >
                  <FaXmark />
                </button>
              </div>
            ) : (
              <>
                <FaFileLines className="reportDropIcon" />
                <p>Click to choose a PDF or image file</p>
                <p className="reportDropHint">Max size 10MB</p>
              </>
            )}
          </label>
          <button
            type="submit"
            className="symptomSubmitBtn"
            disabled={loading || !file}
          >
            {loading ? (
              <>
                <FaSpinner className="spinIcon" /> Analyzing...
              </>
            ) : (
              <>
                <FaWandMagicSparkles /> Summarize Report
              </>
            )}
          </button>
        </form>
      </div>

      {result && (
        <div className="banner symptomCheckerResult">
          <div className="resultHeader">
            <FaFileMedical />
            <h5>Report Summary</h5>
          </div>

          {result.isValidReport === false ? (
            <div className="resultDisclaimer">
              <FaTriangleExclamation />
              <p>{result.summary}</p>
            </div>
          ) : (
            <>
              <p className="resultExplanation">{result.summary}</p>

              {result.keyFindings && result.keyFindings.length > 0 && (
                <div className="tableWrapper">
                  <table className="findingsTable">
                    <thead>
                      <tr>
                        <th>Test</th>
                        <th>Value</th>
                        <th>Status</th>
                        <th>Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.keyFindings.map((finding, index) => (
                        <tr key={index}>
                          <td>{finding.test}</td>
                          <td>{finding.value}</td>
                          <td>
                            <span
                              className={`statusPill ${
                                STATUS_CLASS[finding.status] ||
                                "value-pending"
                              }`}
                            >
                              {finding.status}
                            </span>
                          </td>
                          <td>{finding.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          <div className="resultDisclaimer">
            <FaTriangleExclamation />
            <p>{result.disclaimer}</p>
          </div>
        </div>
      )}

      <div className="banner symptomCheckerResult">
        <div className="resultHeader">
          <FaClockRotateLeft />
          <h5>Past Reports</h5>
        </div>
        {historyLoading ? (
          <p className="resultExplanation">Loading history...</p>
        ) : history.length === 0 ? (
          <p className="resultExplanation">
            You haven't summarized any reports yet.
          </p>
        ) : (
          <div className="reportHistoryList">
            {history.map((item) => (
              <div className="reportHistoryItem" key={item._id}>
                <div className="reportHistoryItemHeader">
                  <span className="reportHistoryFileName">
                    {item.fileName}
                  </span>
                  <span className="reportHistoryDate">
                    {formatDate(item.createdAt)}
                  </span>
                </div>
                <p className="reportHistorySummary">{item.summary}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ReportSummarizer;
