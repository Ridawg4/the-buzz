import {daysOfWeek} from "../DaysOfWeek.js";
import React, {useRef, useState} from "react";
import {useDjActions} from "../../Contexts/DjActionsContext.jsx";

function CreateShow({show, setModifiedEditedShow, confirmDeleteShow}) {
    const editedShowRef = useRef(structuredClone(show));

    const verifyAccountDeletion = () => {
        document.getElementById("Account-Deletion-Confirmation-Popup").style.display = "grid";
    }

    const closePopup = () => {
        document.getElementById("Account-Deletion-Confirmation-Popup").style.display = "none";
    }

    const updateModifiedEditedShow = (event) => {
        switch (event.target.id) {
            case "showName":
                editedShowRef.current.title = event.target.value;
                break;
            case "showDesc":
                editedShowRef.current.description = event.target.value;
                break;
            case "showWeekDate":
                editedShowRef.current.showWeekDay = event.target.value;
                break;
            case "showStartTime":
                editedShowRef.current.startTime = event.target.value
                break;
            case "showEndTime":
                editedShowRef.current.endTime = event.target.value
                break;
        }

        setModifiedEditedShow(editedShowRef.current)
    }

        return(<div className="show-creation-widget">
            <form>
                <div className="show-form-input">
                    <label htmlFor="showName">Show Name</label>
                    <input onInput={updateModifiedEditedShow} id="showName" type="text" placeholder="Show name" defaultValue={show.title}></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showDesc">Show Description</label>
                    <textarea onInput={updateModifiedEditedShow} id="showDesc" placeholder="Show description" defaultValue={show.description}></textarea>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showWeekDate">Show Weekday</label>
                    <select onChange={updateModifiedEditedShow} id="showWeekDate" name="showWeekDate" defaultValue={show.showWeekDay}>
                        {daysOfWeek.map((day, index) => (
                            <option key={day} value={index}>{day}</option>
                        ))}
                    </select>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showStartTime">Show Start Time</label>
                    <input onInput={updateModifiedEditedShow} id="showStartTime" step={300} type="time" defaultValue={show.startTime}></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showEndTime">Show End Time</label>
                    <input onInput={updateModifiedEditedShow} id="showEndTime" step={300} type="time" defaultValue={show.endTime}></input>
                </div>
        </form>
            <button className="deleteAccountButton" onClick = {verifyAccountDeletion}>Delete Show</button>
            <div id="Account-Deletion-Confirmation-Popup">
                <h4>Woah there!</h4>
                <p>This action will permanently delete your show and all episodes recorded</p>
                <div id="options">
                    <button onClick = {closePopup}>Cancel</button>
                    <button onClick = {() => {
                        confirmDeleteShow(show)
                    }}>Delete Show</button>
                </div>
            </div>
        </div>)
}

export default CreateShow;