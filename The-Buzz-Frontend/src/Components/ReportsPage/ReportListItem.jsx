import {useContext} from "react";
import {useUserAuth} from "../../Contexts/UserContext.jsx";
import AccountInfoPopup from "../AccountPage/AccountInfoPopup.jsx";
import ShowsPopup from "../ShowsPage/ShowsPopup.jsx";
import DjPopup from "../DJPage/DjPopup.jsx";

function UserListItem({reportId, contentType, contentUUID = null, contentId = null, userWhoReported, dateReported, reason, setIsHandling}) {
    const globalUser = useUserAuth();

    const handleReport = () => {
        setIsHandling(true, reportId)
    }
    const isUUIDOrId = () => {
        if(contentId === 0) {
            return (contentUUID)
        } else {
            return (contentId)
        }
    }
    const isReportAnonymous = () => {
        if(userWhoReported === "ec61f5f9-33dc-4905-9b84-468bc506a7a3") {
            return "Anonymous"
        } else {
            return userWhoReported
        }
    }
    const showItemThatWasReported = () => {
        if(contentType === "user-account") {
            return (<AccountInfoPopup userId ={contentUUID} />)
        }
        if(contentType === "dj-profile") {
            return (<DjPopup djId ={contentUUID} />)
        }
        if(contentType === "comment") {

        }
        if(contentType === "show") {
            return (<ShowsPopup showId={contentUUID}/>)
        }
        if(contentType === "show-audio") {

        }
        return (<p>{contentType}</p>)
    }

    return (
        <div className="report-list-item" key={reportId} onClick={handleReport}>
            <label>Report Id:</label>
            <p>{reportId}</p>
            <label>Reported Content:</label>
            {showItemThatWasReported()}
            <label>Reported By</label>
            <p>{isReportAnonymous()}</p>
            <label>Created at:</label>
            <p>{dateReported}</p>
            <label>Reason:</label>
            <p>{reason}</p>
        </div>
    )
}

export default UserListItem;