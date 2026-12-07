import ScheduleDay from "./ScheduleDay.jsx";

// Days of the week
const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

// Organizes scheduled shows by day
function ScheduleGrid({ shows = [] }) {

    return (
        <div className="schedule-grid">

            {days.map((day, index) => {

                // Retrieve shows scheduled for this day
                const dailyShows = shows.filter((show) =>
                    Number(show.showDate ?? show.showWeekDay) === index
                );

                // Sort shows by starting time
                dailyShows.sort((a, b) =>
                    (a.startTime || "").localeCompare(b.startTime || "")
                );

                return (
                    <ScheduleDay
                        key={day}
                        day={day}
                        shows={dailyShows}
                    />
                );

            })}

        </div>
    );
}

export default ScheduleGrid;