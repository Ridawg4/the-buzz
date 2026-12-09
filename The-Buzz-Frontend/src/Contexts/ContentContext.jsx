import {
    createContext,
    useContext,
    useState,
    useCallback
} from "react";

import {useMessage} from "./MessageContext.jsx";
import ReportContent from "../Components/ReportContent.jsx";
import {useUserAuth} from "./UserContext.jsx";

const ContentContext = createContext(null);

export function ContentContextProvider({ children }) {
    const { setMessage } = useMessage();
    const [contentToReport, setContentToReport] = useState(null);
    const [reportMenuVisible, setReportMenuVisible] = useState(false);
    const [playingShow, setPlayingShow] = useState(false);
    const [isAudioBarExpanded, setIsAudioBarExpanded] = useState(true);
    const [urlToPlay, setUrlToPlay] = useState(
        "/api/v1/content/audio/live"
    );
    const {userId} = useUserAuth();

    // Existing audio playback functionality
    const fetchShowAudio = (show) => {

        if (show.showId === null || show.showId === undefined) {
            setUrlToPlay(
                "/api/v1/content/audio/live"
            );
        }

        if (show.showId === "live-audio") {
            setUrlToPlay(
                "/api/v1/content/audio/live"
            );
        } else {
            setPlayingShow(show);

            setUrlToPlay(
                "/api/v1/content/audio/"
                + show.showId + "/recorded.m3u8"
            );
        }
    };

    // Opens the content reporting popup
    const initReportContentPopup = (content) => {
        setContentToReport(content);
        setReportMenuVisible(true);
    };

    // Closes the content reporting popup
    const closeReportPopup = () => {
        setContentToReport(null);
        setReportMenuVisible(false);
    };

    // Existing content reporting functionality
    const reportContent = async (form) => {
        return await fetch(
            "/api/v1/content/report/report-content",
            {
                method: "POST",
                credentials: "include",
                body: form,
            }
        ).then((res) => {

            if (res.status === 201) {
                setMessage("Report submitted!", "success");
                closeReportPopup();
            }

            if (res.status === 400) {
                setMessage();
            }

            if (res.status === 403) {
                setMessage(
                    "You are not authorized to report content",
                    "error"
                );
            }

            if (res.status === 500) {
                setMessage();
            }
        });
    };

    const getDjProfiles = async () => {
        return await fetch("/api/v1/content/dj", {
            method: "GET",
            credentials: "include",
        }).then((res) => {
            if(res.status === 200) {
                return res.json().then(data => {
                    return {success: true, data: data};
                });
            }
            if(res.status === 400) {
                setMessage();
            }
            if(res.status === 403) {
                setMessage("You are not authorized to view show listings", "error");
            }
            if(res.status === 500) {
                setMessage();
            }
            return {success: false, data: []};
        });
    };

    const getDjProfilesByDjId = async (djId) => {
        return await fetch("/api/v1/content/dj/" + djId, {
            method: "GET",
            credentials: "include",
        }).then((res) => {
            if(res.status === 200) {
                return res.json().then(data => {
                    return {success: true, data: data};
                });
            }
            if(res.status === 400) {
                setMessage();
            }
            if(res.status === 403) {
                setMessage("You are not authorized to view DJs", "error");
            }
            if(res.status === 500) {
                setMessage();
            }
            return {success: false, data: null};
        });
    };

    const getCommentsByPostIdAndContentType = async (postId, contentType) => {
        return await fetch(
            "/api/v1/content/comment/get-all-comments-by-post-and-type?postId="
            + postId + "&contentType=" + contentType,
            {
                method: "GET",
                credentials: "include",
            }
        ).then((res) => {
            if(res.status === 200) {
                return res.json().then(data => {
                    return {success: true, data: data};
                });
            }
            if(res.status === 404) {
                return {success: true, data: []};
            }
            if(res.status === 400) {
                setMessage();
            }
            if(res.status === 403) {
                setMessage("You are not authorized to view comments", "error");
            }
            if(res.status === 500) {
                setMessage();
            }
            return {success: false, data: []};
        });
    };

    const loadUserDetails = async (userId) => {
        return await fetch(
            "/api/v1/content/user/load-profile-info?userId=" + userId,
            {credentials: "include"}
        ).then((response) => {
            if(response.status === 200) {
                return response.json().then((json) => {
                    let userObject = {};
                    userObject.username = json.username;
                    userObject.userJoinDate = json.join_date;
                    userObject.fullName = json.full_name;
                    userObject.userDesc = json.user_desc;

                    return userObject;
                });
            } else {
                return null;
            }
        });
    };

    const postComment = async (commentText, postId, contentType) => {
        let form = new FormData();
        form.append("commentContent", commentText);
        form.append("postId", postId);
        form.append("contentType", contentType);

        return await fetch("/api/v1/comment/create-comment", {
            method: "POST",
            credentials: "include",
            body: form,
        }).then((res) => {
            if(res.status === 201) {
                setMessage("Comment posted!", "success");
                return {success: true};
            }
            if(res.status === 400) {
                setMessage();
                return {success: false};
            }
            if(res.status === 403) {
                setMessage("You are not authorized to create comments", "error");
                return {success: false};
            }
            if(res.status === 500) {
                setMessage();
                return {success: false};
            }
            return {success: false};
        });
    };

    // Existing show listings functionality
    const getShowListings = async () => {
        return await fetch(
            "/api/v1/content/shows",
            {
                method: "GET",
                credentials: "include",
            }
        ).then((res) => {
            if (res.status === 200) {
                return res.json().then(data => {
                    return {
                        success: true,
                        data: data
                    };
                });
            }

            if (res.status === 400) {
                setMessage();
            }

            if (res.status === 403) {
                setMessage(
                    "You are not authorized to view show listings",
                    "error"
                );
            }

            if (res.status === 500) {
                setMessage();
            }

            return {success: false, data: []};
        });
    };

    // GET FAVORITES
    const getFavorites = async () => {
        try {
            const res = await fetch(
                "/api/v1/favorites/get-favorites",
                {
                    method: "GET",
                    credentials: "include",
                }
            );

            if (res.status === 200) {
                const data = await res.json();
                return {success: true, data: data};
            }

            if (res.status === 401) {
                setMessage("Please log in to view your favorites", "error");
            }

            return {success: false, data: []};
        } catch (error) {
            console.error("Get favorites error:", error);
            return {success: false, data: []};
        }
    };

    // ADD FAVORITE
    const addFavorite = async (showId) => {
        if (userId === null) {
            setMessage("Please log in to add favorites", "error");
            return {success: false};
        }

        try {
            const res = await fetch(
                "/api/v1/favorites/add-favorite?show_id="
                + encodeURIComponent(showId),
                {
                    method: "POST",
                    credentials: "include",
                }
            );

            if (res.status === 201) {
                return {success: true};
            }

            if (res.status === 409) {
                setMessage("This show is already in your favorites", "error");
            }

            return {success: false};
        } catch (error) {
            console.error("Add favorite error:", error);
            return {success: false};
        }
    };

    // REMOVE FAVORITE
    const removeFavorite = async (showId) => {
        if (userId === null) {
            setMessage("Please log in to remove favorites", "error");
            return {success: false};
        }

        try {
            const res = await fetch(
                "/api/v1/favorites/remove-favorite?show_id="
                + encodeURIComponent(showId),
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            if (res.status === 204) {
                return {success: true};
            }

            return {success: false};
        } catch (error) {
            console.error("Remove favorite error:", error);
            return {success: false};
        }
    };

    const getShowLikes = async () => {
        return await fetch(
            "/api/v1/content/shows-likes",
            {
                method: "GET",
                credentials: "include",
            }
        ).then((res) => {
            if (res.status === 200) {
                return res.json().then(data => {
                    return {
                        success: true,
                        data: data
                    };
                });
            }

            if (res.status === 400) {
                setMessage();
            }

            if (res.status === 403) {
                setMessage(
                    "You are not authorized to view show listings",
                    "error"
                );
            }

            if (res.status === 500) {
                setMessage();
            }

            return {success: false, data: []};
        });
    };

    // Retrieves the weekly show schedule from the backend
    const getShowSchedule = useCallback(async () => {
        try {
            const res = await fetch(
                "/api/v1/shows/schedule",
                {
                    method: "GET",
                    credentials: "include",
                    headers: {
                        "Accept": "application/json"
                    }
                }
            );

            if (!res.ok) {
                throw new Error(
                    "Failed to retrieve show schedule: " + res.status
                );
            }

            const data = await res.json();

            if (!Array.isArray(data)) {
                throw new Error("Invalid show schedule response");
            }

            return {
                success: true,
                data: data
            };

        } catch (error) {
            console.error("Show schedule error:", error);

            return {
                success: false,
                data: []
            };
        }
    }, []);

    const toggleLikedShow = async (showId, isLiked) => {
        if(userId === null) {
            return {success: false};
        } else {
            let form = new FormData();
            form.append("showId", showId);
            form.append("likeShow", isLiked);

            return fetch("/api/v1/show/toggle-show-like", {
                method: "POST",
                credentials: "include",
                body: form
            }).then((res) => {
                if(res.status === 201) {
                    return {success: true};
                } else {
                    return res.text().then(text => {
                        setMessage(text, "error");
                        return {success: false};
                    });
                }
            });
        }
    };

    const deleteComment = async (commentId) => {
        return await fetch(
            "/api/v1/comment/delete-comment?commentId=" + commentId,
            {
                method: "POST",
                credentials: 'include',
            }
        ).then(response => {
            if (response.status === 204) {
                setMessage("Comment deleted successfully!", "success");
                return {success: true};
            }
            if(response.status === 403) {
                setMessage("You are not authorized to delete comments", "error");
                return {success: false};
            }
            setMessage();
            return {success: false};
        });
    };

    return (
        <ContentContext.Provider value={{
            urlToPlay,
            fetchShowAudio,
            initReportContentPopup,
            reportContent,
            getShowListings,
            getFavorites,
            addFavorite,
            removeFavorite,
            playingShow,
            getShowSchedule,
            getShowLikes,
            toggleLikedShow,
            getDjProfiles,
            getDjProfilesByDjId,
            getCommentsByPostIdAndContentType,
            postComment,
            loadUserDetails,
            isAudioBarExpanded,
            setIsAudioBarExpanded,
            deleteComment
        }}>

            <ReportContent
                contentToReport={contentToReport}
                isVisible={reportMenuVisible}
                closeReportPopup={closeReportPopup}
            />

            {children}

        </ContentContext.Provider>
    );
}

export function useContent() {
    const context = useContext(ContentContext);

    if (context === null) {
        throw new Error("ContentContext must be defined");
    }

    return context;
}
