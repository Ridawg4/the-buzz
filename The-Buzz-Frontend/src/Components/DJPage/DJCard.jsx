// Reusable component for displaying individual DJs

import {useContent} from "../../Contexts/ContentContext.jsx";
import ReportButton from "../ReportButton.jsx";

function DJCard({ dj, live = false, showReportButton = true }) {

    console.log(dj);

    return (
        <article className="dj-card">

            <div className="dj-photo">
                {dj.image ? (
                    <img src={dj.image} alt={dj.djName} />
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

                {(dj.showName.length > 0) ? (<p className="shows-label">Shows:</p>) : null}

                <ul className="dj-shows">
                    {dj.showName?.map((showTitle, index) => (
                        <li key={index}>{showTitle}</li>
                    ))}
                </ul>

            </div>
            {showReportButton && <ReportButton isVisible={showReportButton} content={dj} /> }

        </article>
    );
}

export default DJCard;