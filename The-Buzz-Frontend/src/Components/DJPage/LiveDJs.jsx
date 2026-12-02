import DJCard from "./DJCard.jsx";

// Displays all DJs that are currently live
function LiveDJs({ djs = [] }) {
    return (
        <section className="djs-section">

            <h1>Currently Live DJs</h1>

            <div className="djs-grid live-grid">
                {djs.map((dj) => (
                    <DJCard
                        key={dj.id}
                        dj={dj}
                        live
                    />
                ))}
            </div>

        </section>
    );
}

export default LiveDJs;