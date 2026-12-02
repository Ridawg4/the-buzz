// Reusable component for displaying individual shows

function ShowCard({ show, live = false }) {
    return (
        <article className="show-card">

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

                <h3>{show.name}</h3>

                <p className="show-host">
                    Hosted by: {show.host}
                </p>

                <p className="show-genre">
                    {show.genre}
                </p>

                <p className="show-schedule">
                    {show.schedule}
                </p>

                <p className="show-description">
                    {show.description}
                </p>

            </div>

        </article>
    );
}

export default ShowCard;