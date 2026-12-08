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

    const [urlToPlay, setUrlToPlay] = useState(
        "http://localhost:8080/api/v1/content/audio/live"
    );
    const {userId} = useUserAuth()

    // Existing audio playback functionality
    const fetchShowAudio = (show) => {

        if (show.showId === null || show.showId === undefined) {

            setUrlToPlay(
                "http://localhost:8080/api/v1/content/audio/live"
            );

        }

        if (show.showId === "live-audio") {

            setUrlToPlay(
                "http://localhost:8080/api/v1/content/audio/live"
            );

        } else {

            setPlayingShow(show);

            setUrlToPlay(
                "http://localhost:8080/api/v1/content/audio/"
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
            "http://localhost:8080/api/v1/content/report/report-content",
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

    // Existing show listings functionality
    const getShowListings = async () => {

        return await fetch(
            "http://localhost:8080/api/v1/content/shows",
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

        });
    };

    const getShowLikes = async () => {

        return await fetch(
            "http://localhost:8080/api/v1/content/shows-likes",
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

        });
    };

    // Retrieves the weekly show schedule from the backend
    const getShowSchedule = useCallback(async () => {

        try {

            const res = await fetch(
                "http://localhost:8080/api/v1/shows/schedule",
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
            form.append("showId", showId)
            form.append("likeShow", isLiked)

            return fetch("http://localhost:8080/api/v1/show/toggle-show-like", {
                method: "POST",
                credentials: "include",
                body: form
            }).then((res) => {
                if(res.status === 201) {
                    return {success: true};
                } else {
                    return res.text().then(text => {
                        setMessage(text, "error")
                        return {success: false};
                    })
                }
            })
        }
    }

    return (
        <ContentContext.Provider value={{
            urlToPlay,
            fetchShowAudio,
            initReportContentPopup,
            reportContent,
            getShowListings,
            playingShow,
            getShowSchedule,
            getShowLikes,
            toggleLikedShow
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

        throw new Error("UserAuth must be defined");

    }

    return context;
}