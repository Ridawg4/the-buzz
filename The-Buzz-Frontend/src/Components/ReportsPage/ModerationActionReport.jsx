import React, {useContext} from "react";
import ReportUserEdit from "./ReportUserEdit.jsx";
import ReportDjEdit from "./ReportDjEdit.jsx";
import ReportShowEdit from "./ReportShowEdit.jsx";
import {useUserAuth} from "../../Contexts/UserContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";
import {useModeration} from "../../Contexts/ModerationContext.jsx";

const userAccountOptions = [{key: "nothing", value: "No Action"},
    {key: "warn", value: "Warn User"}, {key: "edit", value:"Edit User Account"},
    {key: "ban", value: "Ban User"}]
const djProfileOptions = [{key: "nothing", value: "No Action"},
    {key: "edit", value: "Edit Dj Profile"}]
const showOptions = [{key: "nothing", value: "No Action"},
    {key: "edit", value: "Edit Show Listing"}, {key: "delete", value: "Delete Show Listing"}]
const showAudioOptions = [{key: "nothing", value: "No Action"},
    {key: "delete", value: "Delete Show Audio"}]
const commentOptions = [{key: "nothing", value: "No Action"}, {key: "delete", value: "Delete Comment"}]

function ModerationActionReport({ contentObject, reportId, contentType, reportObject, closeHandlingReport }) {
    const [activeAction, setActiveAction] = React.useState("");
    const [explanation, setExplanation] = React.useState("");
    const [textFormData, setTextFormData] = React.useState(null);
    const [imageFormData, setImageFormData] = React.useState(null);
    const [modifiedEditedShow, setModifiedEditedShow] = React.useState(null);
    const [modifiedDjProfileForm, setModifiedDjProfileForm] = React.useState(null);
    const [modifiedDjProfilePicForm, setModifiedDjProfilePicForm] = React.useState(null);
    const [savedReport, setSavedReport] = React.useState(false);
    const globalUser = useUserAuth();
    const {submitReport} = useModeration();

    const changeActionType = () => {
        let actionOption = document.getElementById(reportId + "-Action-Dropdown");

        setActiveAction(actionOption.value)
    }

    const changeExplanation = () => {
        let explanationOption = document.getElementById(reportId + "-Explanation-Dropdown");

        setExplanation(explanationOption.value)
    }

    const saveChangesFromForm = (formData, dataType) => {
        if(dataType === "text") {
            setTextFormData(formData);
        }
        if(dataType === "image") {
            setImageFormData(formData);
        }
    }

    const showActiveAction = () => {
        if (contentType === "user-account") {
            if (activeAction === "noting") {
                return (<></>);
            }
            if (activeAction === "warn") {
                return (<></>);
            }
            if (activeAction === "edit") {
                return (<ReportUserEdit userObject={contentObject} reportId={reportId} contentType={contentType} sendValuesToParent={saveChangesFromForm} />);
            }
            if (activeAction === "ban") {
                return (<input id={reportId + "-BanLengthInput"} type="datetime-local"></input>);
            }
            return (<></>);
        }
        if (contentType === "comment") {
            if (activeAction === "noting") {
                return (<></>);
            }
            if (activeAction === "edit") {
                // return (<ReportUserEdit userObject={userObject} reportId={reportId} contentType={contentType} sendValuesToParent={saveChangesFromForm} />);
            }
            if (activeAction === "delete") {
                return (<></>);
            }
            return (<></>);
        }
        if (contentType === "dj-profile") {
            if (activeAction === "noting") {
                return (<></>);
            }
            if (activeAction === "edit") {
                return (<ReportDjEdit dj={contentObject} reportId={reportId} contentType={contentType} setDjProfileForm={setModifiedDjProfileForm} setDjProfilePicForm={setModifiedDjProfilePicForm}/>);
            }
            if (activeAction === "delete") {
                return (<></>);
            }
            return (<></>);
        }
        if (contentType === "show") {
            if (activeAction === "noting") {
                return (<></>);
            }
            if (activeAction === "edit") {
                return (<ReportShowEdit show={contentObject} reportId={reportId} contentType={contentType} setModifiedEditedShow={setModifiedEditedShow} />);
            }
            if (activeAction === "delete") {
                return (<></>);
            }
            return (<></>);
        }
        if (contentType === "show-audio") {
            if (activeAction === "noting") {
                return (<></>);
            }
            if (activeAction === "delete") {
                return (<></>);
            }
            return (<></>);
        }
        else {
            return (<></>);
        }
    }

    const showExplanationBox = () => {
        if(explanation === "other") {
            return (<textarea className="ModerationReasonTextArea" id={reportId + "-Response"} placeholder="Enter Reason here" maxLength="150" ></textarea>)
        } else {
            return (null)
        }
    }

    const cancelReport = () => {
        closeHandlingReport()
    }

    const startSubmitReport = async () => {
        let formData = new FormData();
        let actionOption = document.getElementById(reportId + "-Action-Dropdown");
        let actionOptionValue = actionOption.value;

        formData.append("reportId", reportId);
        formData.append("originalReport", JSON.stringify(reportObject));
        formData.append("handlerId", globalUser.userId);
        formData.append("action", actionOption.value);

        if (explanation !== "other") {
            let explanationOption = document.getElementById(reportId + "-Explanation-Dropdown");
            formData.append("explanation", explanationOption.value);
        } else {
            let textArea = document.getElementById(reportId + "-Response");
            formData.append("explanation", textArea.value);
        }

        if(actionOption.value === "ban") {
            let banInput = document.getElementById(reportId + "-BanLengthInput");
            formData.append("unbanDate", banInput.value);
        }
        let commentId = -1

        if(contentObject.comment_id !== null && contentObject.comment_id !== undefined) {
            commentId = contentObject.comment_id
        }

        if(!savedReport) {
            setSavedReport(true);

            let result = await submitReport(formData, modifiedEditedShow, contentObject, modifiedDjProfileForm, modifiedDjProfilePicForm, textFormData, imageFormData, actionOptionValue, contentType, commentId)

            if(result.success) {
                cancelReport()
            }
            if(result.success) {
                setSavedReport(false);
            }
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        let explanationOption = document.getElementById(reportId + "-Explanation-Dropdown");

        setExplanation(explanationOption.value)

        let actionOption = document.getElementById(reportId + "-Action-Dropdown");

        setActiveAction(actionOption.value)
    })

    const getOptionsForContent = () => {
        if(contentType === "user-account") {
            return (userAccountOptions.map((options, index) => (
                <option value={options.key} key={options.key}>{options.value}</option>
            )))
        }
        if (contentType === "comment") {
            return (commentOptions.map((options, index) => (
                <option value={options.key} key={options.key}>{options.value}</option>
            )))
        }
        if (contentType === "dj-profile") {
            return (djProfileOptions.map((options, index) => (
                <option value={options.key} key={options.key}>{options.value}</option>
            )))
        }
        if (contentType === "show") {
            return (showOptions.map((options, index) => (
                <option value={options.key} key={options.key}>{options.value}</option>
            )))
        }
        if (contentType === "show-audio") {
            return (showAudioOptions.map((options, index) => (
                <option value={options.key} key={options.key}>{options.value}</option>
            )))
        }
    }


    const isSubmitting = () => {
        if(!savedReport) {
            return (<div id={reportId + "ModerationReport"} className="ModerationActionReport">
                <select id={reportId + "-Action-Dropdown"} onChange={changeActionType}>
                    {getOptionsForContent()}
                </select>
                {showActiveAction()}
                <select id={reportId + "-Explanation-Dropdown"} onChange={changeExplanation}>
                    <option value="profanity">Profanity</option>
                    <option value="duplicate">Duplicate Request</option>
                    <option value="other">Other Reason</option>
                </select>
                {showExplanationBox()}
                <div className="ModerationActionReportOptions">
                    <button onClick={cancelReport}>Cancel Report</button>
                    <button onClick={startSubmitReport}>Submit Report</button>
                </div>
            </div>)
        } else {
            return (<div id={reportId + "ModerationReport"} className="ModerationActionReport">
                <LoadingCircle />
            </div>)
        }
    }

    return (isSubmitting())
}

export default ModerationActionReport;