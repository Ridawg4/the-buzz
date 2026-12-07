// Converts database time into a readable format
function formatTime(time) {

    if (!time) return "Not available";

    const [hours, minutes] = time.split(":");

    const hour = Number(hours);

    const period = hour >= 12 ? "PM" : "AM";

    return `${hour % 12 || 12}:${minutes} ${period}`;
}

// Displays an individual scheduled radio show
function ScheduleCard({ show }) {

    return (
        <article className="schedule-card">

            <h3>{show.title}</h3>

            <p className="schedule-time">

                {formatTime(show.startTime)}
                {" - "}
                {formatTime(show.endTime)}

            </p>

            <p className="schedule-description">
                {show.description}
            </p>

        </article>
    );
}

export default ScheduleCard;