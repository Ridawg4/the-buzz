import React, {createContext, useContext, useEffect, useRef, useState} from "react";
import {useUserAuth} from "./UserContext.jsx";
import {useError} from "./ErrorContext.jsx";

const DjActionsContent = createContext(null);

export function DjActionsContextProvider({ children }) {
    const { userId } = useUserAuth();
    const { setError } = useError();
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
                    setError(text)
                })
            }
        }).catch((error) => {
            setError(error)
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
                        setError(data)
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
                setError(error)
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
                setError(error)
                return {success:false, error: error};
            })
        } else {
            setError("Request is missing userId")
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
            setError(error)
            return {success: false};
        })
    }

    const createShow = async (show) => {
        if(show === null || show === undefined) {
            console.log("show was null or undefined");
        }
        if(show.name === "" || show.desc === "" || show.weekDate === ""
            || show.startTime === "" || show.endTime === "") {
            console.log("show is missing a field");
        }

        let form = new FormData();
        form.append("showName", show.name);
        form.append("showDesc", show.desc);
        form.append("showWeekDate", show.weekDate);
        form.append("showStartTime", show.startTime);
        form.append("showEndTime", show.endTime);

        return await fetch("http://localhost:8080/api/v1/shows/create-show", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if (response.ok) {
                return {success: true}
            } else {
                return {success: false}
            }
        }).catch((error) => {
            setError(error)
        })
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

    return (<DjActionsContent.Provider value={{ djProfileExists, submitCreateDjProfileRequest, loadingDjProfileStatus, loadUserDjShows, createShow, showsOwned, loadUserDjDetails, deleteDjProfile }} >
        {children}
    </DjActionsContent.Provider>);
}

export function useDjActions() {
    const context = useContext(DjActionsContent);
    if(context === null){
        throw new Error("UserAuth must be defined");
    }
    return context;
}