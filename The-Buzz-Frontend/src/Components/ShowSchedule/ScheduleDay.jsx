import ScheduleCard from "./ScheduleCard.jsx";

// Displays all scheduled shows for a specific day
function ScheduleDay({ day, shows = [] }) {

    return (
        <section className="schedule-day">

            <h2>{day}</h2>

            <div className="schedule-day-shows">

                {shows.length > 0 ? (

                    shows.map((show) => (
                        <ScheduleCard
                            key={show.showId}
                            show={show}
                        />
                    ))

                ) : (

                    <p className="schedule-empty">
                        No scheduled shows.
                    </p>

                )}

            </div>

        </section>
    );
}

export default ScheduleDay;