import ShowCard from "./ShowsPage/ShowCard.jsx";
import "../pages/css/ReportPopup.css"
import DJCard from "./DJPage/DJCard.jsx";
import {useRef, useState} from "react";
import {useUserAuth} from "../Contexts/UserContext.jsx";
import {useContent} from "../Contexts/ContentContext.jsx";
import Comment from "./Comments/Comment.jsx";

const reportOptions = [
    "Content has profanity",
    "Content incites violence",
    "Content is illegal",
    "Content is evil",
    "Content is by an icky man"
]

function ReportContent({contentToReport, isVisible, closeReportPopup}) {
    const [showTextArea, setShowTextArea] = useState(false);
    const {userId} = useUserAuth();
    const {reportContent} = useContent()
    const contentTypeRef = useRef(null);
    const contentIdTypeRef = useRef(null);
    const contentIdRef = useRef(null);
    const showTypeToReportRef = useRef(null);

    const showTextarea = () => {
        if(showTextArea) {
            return (<textarea className="report-textarea" id="textarea-report-form" placeholder="Enter a report reason"></textarea>)
        } else {
            return null;
        }
    }

    const onSelectionChange = (event) => {
        if(event.target.value === "other") {
            setShowTextArea(true);
        } else {
            setShowTextArea(false);
        }
    }

    const showContentPreview = () => {
        if(contentToReport.showId !== null && contentToReport.showId !== undefined) {
            contentTypeRef.current = "show"
            contentIdTypeRef.current = "uuid"
            contentIdRef.current = contentToReport.showId;
            return <ShowCard show={contentToReport} live={false} showReportButton={false}/>
        }
        if(contentToReport.djId !== null && contentToReport.djId !== undefined) {
            contentTypeRef.current = "dj-profile"
            contentIdTypeRef.current = "uuid"
            contentIdRef.current = contentToReport.djId
            return <DJCard dj={contentToReport} live={false} showReportButton={false}/>
        }
        if(contentToReport.comment_id !== null && contentToReport.comment_id !== undefined) {
            contentTypeRef.current = "comment"
            contentIdTypeRef.current = "id"
            contentIdRef.current = contentToReport.comment_id
            return <Comment comment={contentToReport} showReportButton={false}/>
        }
    }

    const submitReport = () => {
        let selectBox = document.getElementById("select-report-form-box")
        let form = new FormData();

        form.append("contentType", contentTypeRef.current);

        if(contentIdTypeRef.current === "uuid") {
            form.append("contentUUID", contentIdRef.current);
        } else {
            form.append("contentId", contentIdRef.current);
        }

        if(userId !== null) {
            form.append("reporter", userId);
        }

        if(selectBox.value !== "other") {
            form.append("reason", selectBox.value);
        } else {
            let textarea = document.getElementById("textarea-report-form")
            form.append("reason", textarea.value);
        }

        reportContent(form);
    }

    const changeContentTypeBetweenShowAndAudio = () => {
        let selectBox = document.getElementById("select-report-form-show-or-audio-box")

        if(selectBox.value === "show-audio") {
            contentTypeRef.current = "show-audio"
        } else {
            contentTypeRef.current = "show"
        }
    }

    const isContentShowOrShowAudio = () => {
        if(contentToReport.showId !== null && contentToReport.showId !== undefined) {
            return (<>
                <label htmlFor="select-report-form-show-or-audio-box">Which part of the show do you want to report?</label>
                <select id="select-report-form-show-or-audio-box" onChange={changeContentTypeBetweenShowAndAudio}>
                <option key="show" value="show">Show</option>
                <option key="show-audio" value="show-audio">Show Audio</option>
            </select></>)
        }
        return null;
    }

    if(!isVisible) {
        return null;
    }
    return (
        <div className="report-content-form page-blur">
            <div className="report-content-form" id="report-content-form">
                <h1>Report Content</h1>
                <div className="content-preview">
                    <h3>This is the content you have selected to report:</h3>
                    {showContentPreview()}
                </div>
                <form className="report-form">
                    {isContentShowOrShowAudio()}
                    <label htmlFor="select-report-form-box">Select a reason</label>
                    <select id="select-report-form-box" onChange={onSelectionChange}>
                        {reportOptions.map((option) => (
                            <option key={option} value={option}>{option}</option>
                        ))}
                        <option key="other" value="other">Other</option>
                    </select>
                    {showTextarea()}
                </form>
                <div className="options">
                    <button onClick={closeReportPopup}>Close</button>
                    <button onClick={submitReport}>Submit Report</button>
                </div>
            </div>
        </div>
    )
}

export default ReportContent;