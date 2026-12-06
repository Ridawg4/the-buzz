import ShowCard from "./ShowCard.jsx";

// Displays all available radio shows
function AllShows({ shows = [] }) {
    return (
        <section className="shows-section">

            <h2>All Shows</h2>

            <div className="shows-grid all-shows-grid">
                {shows.length > 0 ? (
                    shows.map((show) => (
                        <ShowCard
                            key={show.showId}
                            show={show}
                        />
                    ))
                ) : (
                    <p>No shows available.</p>
                )}
            </div>

        </section>
    );
}

export default AllShows;