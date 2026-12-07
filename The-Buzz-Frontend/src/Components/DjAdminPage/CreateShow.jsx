import {daysOfWeek} from "../DaysOfWeek.js";
import {useEffect, useState} from "react";
import LoadingCircle from "../LoadingCircle.jsx";

function CreateShow({createShow, hasAtLeastOneShow = false, closeModal, haveAnotherOwnerBesideCreator = false}) {
    const [potentialOwners, setPotentialOwners] = useState([]);
    const [isLoading, setIsLoading] = useState(haveAnotherOwnerBesideCreator);

    useEffect(() => {
        if(haveAnotherOwnerBesideCreator) {
            setTimeout(() => {
                let result = fetch("http://localhost:8080/api/v1/dj/all-dj-users-that-can-have-shows", {
                    method: "GET",
                    credentials: "include"
                }).then(res => {
                    if(res.ok) {
                        res.json().then(data => {
                            setPotentialOwners(data);
                            setIsLoading(false)
                        })
                    }
                })
            }, 5000)
        }
    }, [])

    const createShowEntry = (event) => {
        event.preventDefault()
        let showName = document.getElementById("showName").value;
        let showDesc = document.getElementById("showDesc").value;
        let dayOfWeek = document.getElementById("dayOfWeek").value;
        let showStartTime = document.getElementById("showStartTime").value;
        let showEndTime = document.getElementById("showEndTime").value;

        let showObject;
        if(haveAnotherOwnerBesideCreator) {
            let showOwner = document.getElementById("showPotentialOwners").value;
            showObject = {name: showName, desc: showDesc, dayOfWeek: dayOfWeek,
                startTime: showStartTime, endTime: showEndTime, owner: showOwner};
        } else {
            showObject = {name: showName, desc: showDesc, dayOfWeek: dayOfWeek,
                startTime: showStartTime, endTime: showEndTime};
        }

        console.log(showObject)
        createShow(showObject)
    }

    const cancelShowCreation = () => {
        if(hasAtLeastOneShow) {
            closeModal(false);
        }
    }

    const hasOtherOwner = () => {
        if(!isLoading) {
            if(haveAnotherOwnerBesideCreator) {
                return (<div className="show-form-input">
                    <label htmlFor="showPotentialOwners">Show Owner</label>
                    <select id="showPotentialOwners" name="showPotentialOwners">
                        {potentialOwners.map((owner, index) => (
                            <option key={JSON.parse(owner).djId} value={JSON.parse(owner).djId}>{JSON.parse(owner).djName}</option>
                        ))}
                    </select>
                </div>)
            } else {
                return null;
            }
        } else {
            return (<><label htmlFor="showPotentialOwners">Show Owner</label><LoadingCircle /></>)
        }
    }

        return(<div className="show-creation-widget">
            <form onSubmit={createShowEntry}>
                <div className="show-form-input">
                    <label htmlFor="showName">Show Name</label>
                    <input id="showName" type="text" placeholder="Show name"></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showDesc">Show Description</label>
                    <textarea id="showDesc" placeholder="Show description"></textarea>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showWeekDate">Show Weekday</label>
                    <select id="dayOfWeek" name="dayOfWeek">
                        {daysOfWeek.map((day, index) => (
                            <option key={day} value={index}>{day}</option>
                        ))}
                    </select>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showStartTime">Show Start Time</label>
                    <input id="showStartTime" step={300} type="time"></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showEndTime">Show End Time</label>
                    <input id="showEndTime" step={300} type="time"></input>
                </div>
                {hasOtherOwner()}

                <div className="show-form-buttons">
                    <button onClick={cancelShowCreation}>Cancel</button>
                    <button type="submit">Create Show</button>
                </div>
        </form>
        </div>)
}

export default CreateShow;