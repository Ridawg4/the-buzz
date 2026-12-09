import {useContent} from "../Contexts/ContentContext.jsx";
import reportIcon from "../assets/reportIcon.svg";

function ReportButton({content, isVisible}) {
    const {initReportContentPopup} = useContent()

    const report = (event) => {
        event.stopPropagation()
        initReportContentPopup(content)
    }

    if(!isVisible) {
        return null;
    }
    return (<button className="report-button" onClick={report}>
        <img src={reportIcon} alt="reportIcon" className="report-icon" />
    </button>)
}

export default ReportButton;