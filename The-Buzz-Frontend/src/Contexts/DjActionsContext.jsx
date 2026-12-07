import React, {createContext, useContext, useEffect, useRef, useState} from "react";
import {useUserAuth} from "./UserContext.jsx";
import {useMessage} from "./MessageContext.jsx";

const DjActionsContent = createContext(null);

export function DjActionsContextProvider({ children }) {
    const { userId } = useUserAuth();
    const { setMessage } = useMessage();
    const [djProfileExists, setDjProfileExists] = useState(false);
    const [loadingDjProfileStatus, setLoadingDjProfileStatus] = useState(true);
    const [showsOwned, setShowsOwned] = useState([]);

    const submitCreateDjProfileRequest = async (form) => {
        let formData = new FormData();


        await fetch("http://localhost:8080/api/v1/dj/create-dj-profile", {
            method: "POST",
            credentials: "include",
            body: form
        }).then((response) => {
            if (response.ok) {
                // loadUserDjDetails()
                setDjProfileExists(true);
            }
        })
        setLoadingDjProfileStatus(true)
    }

    const deleteDjProfile = async () => {
        await fetch("http://localhost:8080/api/v1/dj/delete-dj-profile", {
            method: "POST",
            credentials: "include",
        }).then((response) => {
            if (response.ok) {
                // loadUserDjDetails()
                setDjProfileExists(false);
            }
            if(response.status === 409) {
                response.text().then(text => {
                    setMessage(text)
                })
            }
        }).catch((error) => {
            setMessage(error)
        })
        setLoadingDjProfileStatus(true)
    }

    const checkForUserDjProfile = async () => {
        if(userId !== null) {
            await fetch("http://localhost:8080/api/v1/dj/get-user-dj?userId=" + userId, {
                credentials: 'include',
            }).then(result => {
                if(result.status === 404) {
                    setDjProfileExists(false)
                    setLoadingDjProfileStatus(false);
                    return result.text().then((data) => {
                        return {success:false};
                    })
                } else if(result.status === 200) {
                    setDjProfileExists(true)
                    setLoadingDjProfileStatus(false);
                    return result.json().then((data) => {
                        return {success:true, djProfile: data};
                    })
                }
            }).catch((error) => {
                setMessage(error)
            })
        }
    }

    const loadUserDjDetails = async () => {
        if(userId !== null) {
            return await fetch("http://localhost:8080/api/v1/dj/get-user-dj?userId=" + userId, {
                credentials: 'include',
            }).then(result => {
                if(result.status === 404) {
                    return {success:false};
                }
                if(result.status === 200) {
                    return result.json().then((data) => {
                        return {success:true, djProfile: data};
                    })
                }
                return {success:false};
            }).catch((error) => {
                setMessage(error)
                return {success:false, error: error};
            })
        } else {
            setMessage("Request is missing userId")
            return {success:false};
        }
    }

    const loadUserDjShows = async () => {
        return await fetch("http://localhost:8080/api/v1/shows/owned-shows?userId=" + userId, {
            credentials: 'include',
        }).then(result => {
            if(result.status === 404) {
                console.log("User has no shows")
                setShowsOwned([]);
                return {success: true,
                shows: []};
            } else {
                return result.json().then((json) => {
                    setShowsOwned(json);
                    console.log("User has shows")
                    return {success: true,
                        shows: json};
                })
            }
        }).catch((error) => {
            setMessage(error)
            return {success: false};
        })
    }

    const createShow = async (show) => {
        if(show === null || show === undefined) {
            console.log("show was null or undefined");
        }
        if(show.name === "" || show.desc === "" || show.dayOfWeek === ""
            || show.startTime === "" || show.endTime === "") {
            console.log("show is missing a field");
        }

        let form = new FormData();
        form.append("showName", show.name);
        form.append("showDesc", show.desc);
        form.append("dayOfWeek", show.dayOfWeek);
        form.append("showStartTime", show.startTime);
        form.append("showEndTime", show.endTime);

        return await fetch("http://localhost:8080/api/v1/shows/create-show", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if (response.ok) {
                setMessage("Show was created!", "success")
                return {success: true}
            } else {
                response.text().then(text => {
                    setMessage(text)
                })
                setMessage()
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error)
        })
    }

    const editShow = async (show) => {
        if(show === null || show === undefined) {
            console.log("show was null or undefined");
        }
        if(show.title === "" || show.description === "" || show.showWeekDay === ""
            || show.startTime === "" || show.endTime === "") {
            console.log("show is missing a field");
        }

        let form = new FormData();
        form.append("showId", show.showId);
        form.append("title", show.title);
        form.append("description", show.description);
        form.append("dayOfWeek", show.showWeekDay);
        form.append("startTime", show.startTime);
        form.append("endTime", show.endTime);

        console.log(show)
        console.log(form);

        return await fetch("http://localhost:8080/api/v1/shows/modify-show", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if (response.ok) {
                setMessage("Show was modified!", "success")
                return {success: true}
            } else {
                setMessage();
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error)
        })
    }

    const deleteShow = async (show) => {
        if(show === null || show === undefined) {
            console.log("show was null or undefined");
        }
        if(show.showId === "") {
            console.log("showId is missing");
        }

        let form = new FormData();
        form.append("showId", show.showId);

        console.log(form);

        return await fetch("http://localhost:8080/api/v1/shows/delete-show", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if (response.ok) {
                setMessage("Show was deleted", "success")
                return {success: true}
            } else {
                setMessage();
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error)
        })
    }

    const uploadEpisodeAudio = async (form, show) => {
        return await fetch("http://localhost:8080/api/v1/audio/upload-show-audio?showId=" + show.showId, {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if (response.status === 202) {
                setMessage("Audio was uploaded successfully!", "success")
                return {success: true}
            }
            if(response.status === 400) {
                return response.text().then(text => {
                    setMessage(text, "error")
                    return {success: false}
                })
            }
            if(response.status === 403) {
                setMessage("You are not authorized to upload episode audio.", "error")
                return {success: false}
            }
            else {
                setMessage()
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error)
            return {success: false}
        })
    }

    const deleteShowAudio = async (show) => {
        if(show === null || show === undefined) {
            console.log("show was null or undefined");
        }
        if(show.showId === "") {
            console.log("showId is missing");
        }

        let form = new FormData();
        form.append("showId", show.showId);

        console.log(form);

        return await fetch("http://localhost:8080/api/v1/shows/delete-show-audio", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if (response.ok) {
                setMessage("Show audio was deleted", "success")
                return {success: true}
            } else {
                setMessage();
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error)
        })
    }

    const modifyShowVisibility = async (show, isVisible) => {
        let form = new FormData();
        form.append("showId", show.showId);
        form.append("visibility", isVisible);

        return await fetch("http://localhost:8080/api/v1/shows/change-show-visibility", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            console.log(response.status)
            if(response.status === 403) {
                setMessage("You are not authorized to modify show visibility", "error")
                return {success: false}
            }
            if(response.ok) {
                setMessage("Show visibility modified successfully", "success")
                return {success: true}
            } else {
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error, "error")
            return {success: false}
        })
    }

    const changeShowsOwnedVisibility = (show, isVisible) => {
        let modifiedOwnedShows = [...showsOwned]

        for(let i = 0; i < modifiedOwnedShows.length; i++) {
            if(modifiedOwnedShows[i].showId === show.showId) {
                modifiedOwnedShows[i].isVisible = isVisible;
            }
        }

        setShowsOwned(modifiedOwnedShows);
    }

    useEffect(() => {
        let loadUserDjInterval = setInterval(() => {
            if(loadingDjProfileStatus) {
                checkForUserDjProfile()
            }
        }, 1000)

        return () => {
            clearInterval(loadUserDjInterval);
        };
    }, [userId, setLoadingDjProfileStatus, loadingDjProfileStatus, checkForUserDjProfile])

    return (<DjActionsContent.Provider value={{ djProfileExists, submitCreateDjProfileRequest, loadingDjProfileStatus, loadUserDjShows, createShow, showsOwned, loadUserDjDetails, deleteDjProfile, editShow, deleteShow, uploadEpisodeAudio, deleteShowAudio, modifyShowVisibility, changeShowsOwnedVisibility }} >
        {children}
    </DjActionsContent.Provider>);
}

export function useDjActions() {
    const context = useContext(DjActionsContent);
    if(context === null){
        throw new Error("djActions must be defined");
    }
    return context;
}