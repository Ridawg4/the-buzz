import "./css/Favorites.css";
import Navbar from "../Components/Navigation/Navbar.jsx";
import {useEffect, useState} from "react";
import {useContent} from "../Contexts/ContentContext.jsx";
import ShowCard from "../Components/ShowsPage/ShowCard.jsx";
import LoadingCircle from "../Components/LoadingCircle.jsx";

function Favorites() {
    const {
        getFavorites,
        getShowListings,
        removeFavorite
    } = useContent();

    const [favoriteShows, setFavoriteShows] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadFavorites = async () => {
        setIsLoading(true);

        const favoritesResult = await getFavorites();
        const showsResult = await getShowListings();

        if (favoritesResult.success && showsResult.success) {
            const favoriteIds = favoritesResult.data.map(id => String(id));

            const filteredShows = showsResult.data.filter(show =>
                favoriteIds.includes(String(show.showId))
            );

            setFavoriteShows(filteredShows);
        }

        setIsLoading(false);
    };

    const handleRemoveFavorite = async (showId) => {
        const result = await removeFavorite(showId);

        if (result.success) {
            setFavoriteShows(previous =>
                previous.filter(show => show.showId !== showId)
            );
        }
    };

    useEffect(() => {
        loadFavorites();
    }, []);

    return (
        <>
            <Navbar />

            <main className="favorites-page">
                <h1>Favorites</h1>

                {isLoading ? (
                    <div className="centerdiv">
                        <h2>Loading favorites...</h2>
                        <LoadingCircle />
                    </div>
                ) : favoriteShows.length === 0 ? (
                    <p>You haven't added any favorite shows yet.</p>
                ) : (
                    <div className="favorites-list">
                        {favoriteShows.map(show => (
                            <div
                                className="favorite-show-item"
                                key={show.showId}
                            >
                                <ShowCard
                                    show={show}
                                    showReportButton={false}
                                />

                                <button
                                    onClick={() =>
                                        handleRemoveFavorite(show.showId)
                                    }
                                >
                                    Remove from Favorites
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </>
    );
}

export default Favorites;
