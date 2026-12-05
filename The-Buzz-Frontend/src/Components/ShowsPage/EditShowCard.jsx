// Reusable component for displaying individual shows
import {getDayOfWeek} from "../DaysOfWeek.js";

function EditShowCard({ show, live = false, editShowCallback }) {

    const convertTimeToAMPM = (time) => {
        let date = new Date();
        date.setHours(time.split(":")[0], show.startTime.split(":")[1], 0)

        return date.toLocaleTimeString(undefined, {
            hour12: true,
            minute: '2-digit',
            hour: '2-digit'
        });
    }

    const editShow = () => {
        editShowCallback(show)
    }

    const deleteShow = () => {

    }

    return (
        <article className="show-card" onClick={() => editShow()}>

            {/* Show image */}
            <div className="show-photo">
                {show.image ? (
                    <img src={show.image} alt={show.name} />
                ) : (
                    <span>WSBU</span>
                )}
            </div>

            {/* Show information */}
            <div className="show-info">

                {live && (
                    <span className="live-badge">
                        ● LIVE NOW
                    </span>
                )}

                <h3>{show.title}</h3>

                <p className="show-host">
                    Hosted by: {show.host}
                </p>

                <p className="show-schedule">
                    Starts at:  {convertTimeToAMPM(show.startTime)}
                </p>

                <p className="show-schedule">
                    Ends at:  {convertTimeToAMPM(show.endTime)}
                </p>

                <p className="show-schedule">
                    Plays on:  {getDayOfWeek(show.showWeekDay)}
                </p>

                <p className="show-description">
                    {show.description}
                </p>

            </div>

        </article>
    );
}

export default EditShowCard;