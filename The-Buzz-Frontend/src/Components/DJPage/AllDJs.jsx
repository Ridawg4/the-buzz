import DJCard from "./DJCard.jsx";

// Displays all registered DJs
function AllDJs({ djs = [] }) {
    return (
        <section className="djs-section">

            <h2>All DJs</h2>

            <div className="djs-grid all-grid">
                {djs.map((dj) => (
                    <DJCard
                        key={dj.djId}
                        dj={dj}
                    />
                ))}
            </div>

        </section>
    );
}

export default AllDJs;