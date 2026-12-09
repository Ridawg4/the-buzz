import ShowCard from "./ShowCard.jsx";

const liveShow = {showId: "live-audio",
    description: "The live 88.3 FM The Buzz Feed", title: "Live Audio",
    hasEpisodeAudio: false, isLiveAudio: true, startTime: "00:00:00", endTime: "00:00:00"}

// Displays shows that are currently live
function LiveShows({ shows = [] }) {

    const getLiveShows = () => {
        return shows.filter(function (show) {
            if(show.showDate === new Date().getDay() && show.startTime < new Date().getTime()
                && show.endTime > new Date().getTime()) {
            return (<ShowCard key={show.showId} show={show} live/>)
        }
        return null;
        });
    }

    return (
        <section className="shows-section">

            <h1>Currently Live Shows</h1>

            <div className="shows-grid live-shows-grid">
                <ShowCard key="live-stream" show={liveShow} live />
                {shows.length > 0 && getLiveShows().length > 0 ? (
                    getLiveShows().map((show) => (
                        <ShowCard key={show.showId} show={show} live />)
                    )) : null
                }
            </div>

        </section>
    );
}

export default LiveShows;