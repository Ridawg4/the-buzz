// Reusable component for displaying individual DJs

import {useContent} from "../../Contexts/ContentContext.jsx";
import ReportButton from "../ReportButton.jsx";

function DJCard({ dj, live = false, showReportButton = true }) {

    return (
        <article className="dj-card">

            <div className="dj-photo">
                {dj.image ? (
                    <img src={dj.image} alt={dj.name} />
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

                <h3>{dj.name}</h3>

                <p className="dj-genre">{dj.genre}</p>

                <p className="shows-label">Shows:</p>

                <ul className="dj-shows">
                    {dj.shows?.map((show, index) => (
                        <li key={index}>{show}</li>
                    ))}
                </ul>

            </div>
            {showReportButton && <ReportButton isVisible={showReportButton} content={dj} /> }

        </article>
    );
}

export default DJCard;