import ModerationAccountInfoPopup from "../AccountPage/ModerationAccountInfoPopup.jsx";
import {useEffect, useState} from "react";
import ModerationActionReport from "./ModerationActionReport.jsx";
import DjPopup from "../DJPage/DjPopup.jsx";
import ShowsPopup from "../ShowsPage/ShowsPopup.jsx";
import CommentPopup from "../Comments/CommentPopup.jsx";

function ReportHandlingPopup({ reportId, contentType, contentUUID = null, contentId = null, userWhoReported, dateReported, reason, closeHandlingReport}) {
    const [creatingReport, setCreatingReport] = useState(false);
    const [loadedContent, setLoadedContent] = useState({});

    const cancelHandling = () => {
        closeHandlingReport();
    }
    const isReportAnonymous = () => {
        if(userWhoReported === "ec61f5f9-33dc-4905-9b84-468bc506a7a3") {
            return "Anonymous"
        } else {
            return (<ModerationAccountInfoPopup userId ={userWhoReported} />)
        }
    }
    const showItemThatWasReported = () => {
        if(contentType === "user-account") {
            return (<><label>Reported User:</label>
                <ModerationAccountInfoPopup userId ={contentUUID} /></>)
        }
        if(contentType === "dj-profile") {
            return (<><label>Reported DJ Profile:</label>
                <DjPopup djId ={contentUUID} /></>)
        }
        if(contentType === "comment") {
            return (<><label>Reported Comment:</label>
                <CommentPopup commentId = {contentId} /></>)
        }
        if(contentType === "show") {
            return (<><label>Reported Show:</label>
                <ShowsPopup showId={contentUUID}/></>)
        }
        if(contentType === "show-audio") {
            return (<><label>Reported Show Audio:</label>
                <ShowsPopup showId={contentUUID}/></>)
        }
        return (<p>{contentType}</p>)
    }

    const loadUserDetails = () => {
        fetch("http://localhost:8080/api/v1/user/load-details?userId=" + contentUUID,
            {credentials: "include"}
        ).then((response) => {

            response.json().then((json) => {
                let userObject = {};
                userObject.userId = json.userId;
                userObject.username = json.username;
                userObject.email = json.email;
                userObject.userJoinDate = json.join_date;
                userObject.fullName = json.full_name;
                userObject.userDesc = json.user_desc;

                setLoadedContent(userObject)
            })
        });
    }

    const loadShowDetails = async () => {
        return await fetch ("http://localhost:8080/api/v1/shows/" + contentUUID, {
            method: "GET",
            credentials: "include"
        }).then((response) => {
            if(response.ok) {
                return response.json().then((data) => {
                    setLoadedContent(data);
                    return {success: true};
                })
            } else {
                return {success: false};
            }
        })
    }

    const loadCommentById = async () => {
        return await fetch("http://localhost:8080/api/v1/comment/" + contentId,
            {credentials: "include"}
        ).then((response) => {
            if (response.status === 200) {
                return response.json()
                    .then((data) => {
                        setLoadedContent(data);
                        return {success: true};
                    })
            } else {
                return {success: false};
            }
        })
    }

    const loadDjProfileDetails = async () => {
        return await fetch ("http://localhost:8080/api/v1/dj/" + contentUUID, {
            method: "GET",
            credentials: "include"
        }).then((response) => {
            if(response.ok) {
                return response.json().then((data) => {
                    setLoadedContent(data);
                    return {success: true};
                })
            } else {
                return {success: false};
            }
        })
    }

    const loadReportContent = () => {
        if(contentType === "user-account") {
            loadUserDetails()
        }
        if(contentType === "dj-profile") {
            loadDjProfileDetails()
        }
        if(contentType === "comment") {
            loadCommentById()
        }
        if(contentType === "show") {
            loadShowDetails()
        }
        if(contentType === "show-audio") {
            loadShowDetails()
        }
    }

    useEffect(() => {
        loadReportContent()
    }, [])

    const createReport = () => {
        setCreatingReport(true);
    }
    const isCreatingReport = () => {
        if(creatingReport) {
            return (<>
                <ModerationActionReport contentObject = {loadedContent} contentType = {contentType} reportId={reportId} reportObject={{reportId, contentType, contentUUID, contentId, userWhoReported, dateReported, reason}} closeHandlingReport = {cancelHandling}/>
                <div className="reportHandlingElement" id={reportId + "-handling-popup"}>
                <label>Report Id:</label>
                <p>{reportId}</p>
                {showItemThatWasReported()}
                <label>Reported By</label>
                <p>{isReportAnonymous()}</p>
                <label>Created at:</label>
                <p>{dateReported}</p>
                <label>Reason:</label>
                <p>{reason}</p>
                <div className="reportHandlingPopupOptions">
                    <button onClick={cancelHandling}>Cancel Report</button>
                    <button onClick={createReport}>Create Report</button>
                </div>
            </div></>)
        } else {
            return (<div className="reportHandlingElement" id={reportId + "-handling-popup"}>
                <label>Report Id:</label>
                <p>{reportId}</p>
                {showItemThatWasReported()}
                <label>Reported By</label>
                <p>{isReportAnonymous()}</p>
                <label>Created at:</label>
                <p>{dateReported}</p>
                <label>Reason:</label>
                <p>{reason}</p>
                <div className="reportHandlingPopupOptions">
                    <button onClick={cancelHandling}>Cancel Report</button>
                    <button onClick={createReport}>Create Report</button>
                </div>
            </div>)
        }
    }

    return (isCreatingReport())
}

export default ReportHandlingPopup;