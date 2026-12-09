// Reusable component for displaying individual DJs
import ReportButton from "../ReportButton.jsx";

function DJCard({ dj, live = false, showReportButton = true, djPopupCallback }) {

    const openDjDetails = () => {
        djPopupCallback(dj)
    }

    return (
        <article className="dj-card" onClick={openDjDetails}>

            <div className="dj-photo">
                {dj.djPfpLocation !== "/" ? (
                    <img src={"http://localhost:8080/api/v1/content/dj/load-profile-picture?djId=" + dj.djId + "&time=" + new Date().getTime()} alt={dj.djName} />
                ) : (
                    <span>WSBU</span>
                )}
            </div>

            <div className="dj-info">

                {live && (
                    <span className="live-badge">
                        ● LIVE NOW
                    </span>
                )}

                <h3>{dj.djName}</h3>

                <p className="dj-genre">{dj.genre}</p>


            </div>
            {showReportButton && <ReportButton isVisible={showReportButton} content={dj} /> }

        </article>
    );
}

export default DJCard;