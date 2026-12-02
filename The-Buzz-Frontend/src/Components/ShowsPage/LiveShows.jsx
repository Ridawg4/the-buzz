import ShowCard from "./ShowCard.jsx";

// Displays shows that are currently live
function LiveShows({ shows = [] }) {
    return (
        <section className="shows-section">

            <h1>Currently Live Shows</h1>

            <div className="shows-grid live-shows-grid">
                {shows.length > 0 ? (
                    shows.map((show) => (
                        <ShowCard
                            key={show.id}
                            show={show}
                            live
                        />
                    ))
                ) : (
                    <p>No shows are currently live.</p>
                )}
            </div>

        </section>
    );
}

export default LiveShows;