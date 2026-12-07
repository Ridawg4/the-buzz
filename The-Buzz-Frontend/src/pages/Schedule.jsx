import "./css/Schedule.css";
import {useEffect, useState} from "react";

import Navbar from "../Components/Navigation/Navbar.jsx";
import ScheduleGrid from "../Components/SchedulePage/ScheduleGrid.jsx";
import {useContent} from "../Contexts/ContentContext.jsx";

function Schedule() {

    const {getShowSchedule} = useContent();

    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Retrieve the schedule from the backend
    useEffect(() => {

        let active = true;

        const loadSchedule = async () => {

            try {

                const result = await getShowSchedule();

                if (!active) return;

                if (result?.success) {

                    setShows(result.data);

                } else {

                    setError("Unable to load the show schedule.");

                }

            } catch {

                if (active) {
                    setError("Failed to connect to the backend.");
                }

            } finally {

                if (active) {
                    setLoading(false);
                }

            }
        };

        loadSchedule();

        return () => {
            active = false;
        };

    }, [getShowSchedule]);

    return (
        <>
            <Navbar />

            <main className="schedule-page">

                <h1>Show Schedule</h1>

                <p>Explore the weekly WSBU radio schedule.</p>

                {loading && (
                    <p>Loading show schedule...</p>
                )}

                {error && (
                    <p className="schedule-error" role="alert">
                        {error}
                    </p>
                )}

                {!loading && !error && (
                    <ScheduleGrid shows={shows} />
                )}

            </main>
        </>
    );
}

export default Schedule;